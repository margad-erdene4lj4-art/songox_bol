import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  EvaluatedCareer,
  evaluateCareers,
  SurveyInput,
} from './data/surveyData';
import {
  clearDraft,
  deleteSubmission,
  ensureUserProfile,
  saveDraft,
  saveSubmission,
  subscribeToDraft,
  subscribeToSubmissions,
  SurveyDraftRecord,
  SurveySubmissionRecord,
  updateSubmissionNote,
} from './services/surveyPersistence';
import { AppTab, Header } from './components/Header';
import { SurveyFlow } from './components/SurveyFlow';
import { ResultsView } from './components/ResultsView';
import { SavedHistoryView } from './components/SavedHistoryView';
import { UniversityGuideView } from './components/UniversityGuideView';

const EMPTY_INPUT: SurveyInput = {
  studentName: '',
  studentGrade: '',
  aimag: '',
  soum: '',
  subjectRatings: {},
  favSubjects: [],
  eyeshSubjects: [],
  hobbies: [],
  envType: '',
  stability: '',
  problemSolve: '',
  teamRole: '',
  strength: '',
  studyHabit: '',
};

function draftToSurveyInput(d: SurveyDraftRecord): SurveyInput {
  return {
    studentName: d.studentName || '',
    studentGrade: d.studentGrade || '',
    aimag: d.aimag || '',
    soum: d.soum || '',
    subjectRatings: d.subjectRatings || {},
    favSubjects: d.favSubjects || [],
    eyeshSubjects: d.eyeshSubjects || [],
    hobbies: d.hobbies || [],
    envType: d.envType || '',
    stability: d.stability || '',
    problemSolve: d.problemSolve || '',
    teamRole: d.teamRole || '',
    strength: d.strength || '',
    studyHabit: d.studyHabit || '',
  };
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AppTab>('survey');
  const [step, setStep] = useState<number>(0);
  const [input, setInput] = useState<SurveyInput>(EMPTY_INPUT);
  const [hasLocalEdits, setHasLocalEdits] = useState(false);

  const [draft, setDraft] = useState<SurveyDraftRecord | null>(null);
  const [draftSaveState, setDraftSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [submissions, setSubmissions] = useState<SurveySubmissionRecord[]>([]);

  const [topCareers, setTopCareers] = useState<EvaluatedCareer[]>([]);
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);
  const [activeSubmissionNote, setActiveSubmissionNote] = useState<string>('');
  const [isSavingResult, setIsSavingResult] = useState(false);

  const pendingGuestSaveRef = useRef<{
    input: SurveyInput;
    topCareers: EvaluatedCareer[];
  } | null>(null);
  const inputRef = useRef(input);
  const stepRef = useRef(step);
  const hasLocalEditsRef = useRef(hasLocalEdits);
  inputRef.current = input;
  stepRef.current = step;
  hasLocalEditsRef.current = hasLocalEdits;

  useEffect(() => {
    let unsubDraft: (() => void) | null = null;
    let unsubSubmissions: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubDraft) {
        unsubDraft();
        unsubDraft = null;
      }
      if (unsubSubmissions) {
        unsubSubmissions();
        unsubSubmissions = null;
      }

      if (!firebaseUser) {
        setUser(null);
        setAuthLoading(false);
        setDraft(null);
        setSubmissions([]);
        return;
      }

      try {
        const profile = await ensureUserProfile(firebaseUser);
        setUser(firebaseUser);
        setAuthLoading(false);

        unsubDraft = subscribeToDraft(firebaseUser.uid, (loadedDraft) => {
          setDraft(loadedDraft);
        });

        unsubSubmissions = subscribeToSubmissions(firebaseUser.uid, (loadedSubs) => {
          setSubmissions(loadedSubs);
        });

        // If user just completed a survey as a guest and clicked "Sign in to save"
        if (pendingGuestSaveRef.current) {
          const pending = pendingGuestSaveRef.current;
          pendingGuestSaveRef.current = null;
          setIsSavingResult(true);
          try {
            const newId = await saveSubmission(
              firebaseUser.uid,
              pending.input,
              pending.topCareers
            );
            setActiveSubmissionId(newId);
            setActiveSubmissionNote('');
            await clearDraft(firebaseUser.uid);
          } finally {
            setIsSavingResult(false);
          }
        } else if (hasLocalEditsRef.current && stepRef.current > 0 && stepRef.current < 4) {
          // Preserve mid-survey guest progress into their draft
          await saveDraft(firebaseUser.uid, stepRef.current, inputRef.current);
        } else if (profile && !hasLocalEditsRef.current && stepRef.current === 0) {
          setInput((prev) => ({
            ...prev,
            studentName: prev.studentName || profile.studentName || '',
            studentGrade: prev.studentGrade || profile.studentGrade || '',
            aimag: prev.aimag || profile.aimag || '',
            soum: prev.soum || profile.soum || '',
          }));
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setUser(firebaseUser);
        setAuthLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubDraft) unsubDraft();
      if (unsubSubmissions) unsubSubmissions();
    };
  }, []);

  // Debounced draft auto-save while logged in during steps 0..3
  useEffect(() => {
    if (!user || !hasLocalEdits || step >= 4) return;
    const hasMeaningfulData =
      step > 0 ||
      Boolean(input.studentGrade) ||
      Boolean(input.aimag) ||
      Object.keys(input.subjectRatings).length > 0;

    if (!hasMeaningfulData) return;

    setDraftSaveState('saving');
    const timer = window.setTimeout(async () => {
      try {
        await saveDraft(user.uid, step, input);
        setDraftSaveState('saved');
      } catch {
        setDraftSaveState('idle');
      }
    }, 700);

    return () => window.clearTimeout(timer);
  }, [user, input, step, hasLocalEdits]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError(
          'Google бүртгэлээр нэвтрэхэд алдаа гарлаа. Хөтөчийн popup цонхыг зөвшөөрөөд дахин оролдоно уу.'
        );
      }
    }
  };

  const handleSignInToSaveResult = async () => {
    if (topCareers.length > 0) {
      pendingGuestSaveRef.current = { input, topCareers };
    }
    await handleSignIn();
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveSubmissionId(null);
    setActiveSubmissionNote('');
  };

  const handleChangeInput = useCallback(
    (updater: (prev: SurveyInput) => SurveyInput) => {
      setHasLocalEdits(true);
      setInput(updater);
    },
    []
  );

  const handleChangeStep = useCallback(
    (nextStep: number) => {
      setStep(nextStep);
      if (user && nextStep < 4) {
        setDraftSaveState('saving');
        void saveDraft(user.uid, nextStep, inputRef.current)
          .then(() => setDraftSaveState('saved'))
          .catch(() => setDraftSaveState('idle'));
      }
    },
    [user]
  );

  const handleResumeDraft = () => {
    if (!draft) return;
    setInput(draftToSurveyInput(draft));
    setHasLocalEdits(true);
    const resumeStep = draft.currentStep >= 1 && draft.currentStep <= 3 ? draft.currentStep : 1;
    setStep(resumeStep);
    setActiveTab('survey');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDiscardDraft = async () => {
    if (!user) return;
    await clearDraft(user.uid);
    setDraft(null);
  };

  const handleCompleteSurvey = async () => {
    const top3 = evaluateCareers(input).slice(0, 3);
    setTopCareers(top3);
    setActiveSubmissionId(null);
    setActiveSubmissionNote('');
    setStep(4);
    setActiveTab('survey');

    if (user) {
      setIsSavingResult(true);
      try {
        const newId = await saveSubmission(user.uid, input, top3, '');
        setActiveSubmissionId(newId);
        await clearDraft(user.uid);
      } finally {
        setIsSavingResult(false);
      }
    }
  };

  const handleOpenSubmission = (sub: SurveySubmissionRecord) => {
    const subInput: SurveyInput = {
      studentName: sub.studentName,
      studentGrade: sub.studentGrade,
      aimag: sub.aimag,
      soum: sub.soum,
      subjectRatings: sub.subjectRatings,
      favSubjects: sub.favSubjects,
      eyeshSubjects: sub.eyeshSubjects,
      hobbies: sub.hobbies,
      envType: sub.envType,
      stability: sub.stability,
      problemSolve: sub.problemSolve,
      teamRole: sub.teamRole,
      strength: sub.strength,
      studyHabit: sub.studyHabit,
    };

    const evaluated = evaluateCareers(subInput);
    const orderedTop3: EvaluatedCareer[] = sub.topCareerIds
      .map((cid, idx) => {
        const found = evaluated.find((c) => c.id === cid);
        if (!found) return null;
        return {
          ...found,
          percent: sub.topCareerPercents[idx] ?? found.percent,
        };
      })
      .filter((item): item is EvaluatedCareer => item !== null);

    setInput(subInput);
    setTopCareers(orderedTop3.length > 0 ? orderedTop3 : evaluated.slice(0, 3));
    setActiveSubmissionId(sub.id);
    setActiveSubmissionNote(sub.note || '');
    setHasLocalEdits(false);
    setStep(4);
    setActiveTab('survey');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetSurvey = async () => {
    setHasLocalEdits(false);
    setActiveSubmissionId(null);
    setActiveSubmissionNote('');
    setTopCareers([]);
    setInput((prev) => ({
      ...EMPTY_INPUT,
      studentName: user ? prev.studentName : '',
      studentGrade: user ? prev.studentGrade : '',
      aimag: user ? prev.aimag : '',
      soum: user ? prev.soum : '',
    }));
    setStep(0);
    setActiveTab('survey');
    if (user) {
      await clearDraft(user.uid);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNote = async (submissionId: string, note: string) => {
    if (!user) return;
    await updateSubmissionNote(user.uid, submissionId, note);
    setActiveSubmissionNote(note);
  };

  const handleDeleteSubmission = async (submissionId: string) => {
    if (!user) return;
    await deleteSubmission(user.uid, submissionId);
    if (activeSubmissionId === submissionId) {
      setActiveSubmissionId(null);
      setActiveSubmissionNote('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        savedCount={submissions.length}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {authError && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-800 text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between gap-3">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError('')}
              className="text-xs font-bold underline cursor-pointer shrink-0"
            >
              Хаах
            </button>
          </div>
        )}

        {activeTab === 'survey' && step < 4 && (
          <SurveyFlow
            step={step}
            input={input}
            user={user}
            draft={draft}
            draftSaveState={draftSaveState}
            onChangeInput={handleChangeInput}
            onChangeStep={handleChangeStep}
            onResumeDraft={handleResumeDraft}
            onSignIn={handleSignIn}
            onCompleteSurvey={handleCompleteSurvey}
          />
        )}

        {activeTab === 'survey' && step === 4 && (
          <ResultsView
            key={activeSubmissionId || 'guest-result'}
            input={input}
            topCareers={topCareers}
            user={user}
            submissionId={activeSubmissionId}
            initialNote={activeSubmissionNote}
            isSavingResult={isSavingResult}
            onSaveNote={handleSaveNote}
            onSignInToSave={handleSignInToSaveResult}
            onResetSurvey={handleResetSurvey}
            onViewHistory={() => {
              setActiveTab('history');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'history' && (
          <SavedHistoryView
            user={user}
            draft={draft}
            submissions={submissions}
            onSignIn={handleSignIn}
            onResumeDraft={handleResumeDraft}
            onDiscardDraft={handleDiscardDraft}
            onOpenSubmission={handleOpenSubmission}
            onDeleteSubmission={handleDeleteSubmission}
            onStartNewSurvey={handleResetSurvey}
          />
        )}

        {activeTab === 'guide' && <UniversityGuideView />}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Бодит Мэргэжил ба Их Сургууль Сонголтын Судалгаа</span>
          <div className="flex items-center gap-4">
            <span>Монголын ЕБС, ЭШ ба Хөдөлмөрийн зах зээлийн лавлагаа</span>
            <a
              href="/bodit-mergejil.html"
              download="bodit-mergejil.html"
              className="font-semibold text-indigo-700 hover:underline whitespace-nowrap"
            >
              HTML файл татах
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
