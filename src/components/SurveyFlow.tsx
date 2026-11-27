import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CloudCheck,
  Loader2,
  LogIn,
  MapPin,
  GraduationCap,
} from 'lucide-react';
import {
  BEHAVIOR_QUESTIONS,
  EYESH_SUBJECTS,
  formatSoumLabel,
  GRADE_OPTIONS,
  MONGOLIA_LOCATIONS,
  REAL_HOBBIES,
  REAL_SUBJECTS,
  SUBJECT_LEVELS,
  SurveyInput,
  WORK_ENV_QUESTIONS,
} from '../data/surveyData';
import { SurveyDraftRecord } from '../services/surveyPersistence';

interface SurveyFlowProps {
  step: number;
  input: SurveyInput;
  user: User | null;
  draft: SurveyDraftRecord | null;
  draftSaveState: 'idle' | 'saving' | 'saved';
  onChangeInput: (updater: (prev: SurveyInput) => SurveyInput) => void;
  onChangeStep: (nextStep: number) => void;
  onResumeDraft: () => void;
  onSignIn: () => void;
  onCompleteSurvey: () => void;
}

export const SurveyFlow: React.FC<SurveyFlowProps> = ({
  step,
  input,
  user,
  draft,
  draftSaveState,
  onChangeInput,
  onChangeStep,
  onResumeDraft,
  onSignIn,
  onCompleteSurvey,
}) => {
  const [errorMsg, setErrorMsg] = useState('');
  const [limitNotice, setLimitNotice] = useState('');

  const soums = input.aimag ? MONGOLIA_LOCATIONS[input.aimag] || [] : [];

  const handleToggleCheckbox = (
    field: 'favSubjects' | 'eyeshSubjects' | 'hobbies',
    value: string,
    maxCount: number
  ) => {
    setLimitNotice('');
    setErrorMsg('');
    onChangeInput((prev) => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter((item) => item !== value) };
      }
      if (current.length >= maxCount) {
        setLimitNotice(`Дээд тал нь ${maxCount} сонголт хийх боломжтой.`);
        return prev;
      }
      return { ...prev, [field]: [...current, value] };
    });
  };

  const handleStart = () => {
    if (!input.studentGrade || !input.aimag || !input.soum) {
      setErrorMsg('Анги болон оршин суугаа аймаг (нийслэл), сум (дүүрэг)-аа сонгоно уу.');
      return;
    }
    setErrorMsg('');
    onChangeStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = (current: number) => {
    setLimitNotice('');
    if (current === 1) {
      const allRated = REAL_SUBJECTS.every(
        (s) => typeof input.subjectRatings[s.id] === 'number'
      );
      if (
        !allRated ||
        input.favSubjects.length === 0 ||
        input.eyeshSubjects.length === 0
      ) {
        setErrorMsg(
          'Бүх 12 хичээлийн түвшинг бөглөж, дор хаяж 1 дуртай хичээл болон 1 ЭШ-ийн хичээл сонгоно уу.'
        );
        return;
      }
      setErrorMsg('');
      onChangeStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (current === 2) {
      if (input.hobbies.length < 2 || !input.envType || !input.stability) {
        setErrorMsg(
          'Бодит сонирхлоос дор хаяж 2-ыг сонгож, ажлын орчны асуултуудад хариулна уу.'
        );
        return;
      }
      setErrorMsg('');
      onChangeStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinish = () => {
    if (
      !input.problemSolve ||
      !input.teamRole ||
      !input.strength ||
      !input.studyHabit
    ) {
      setErrorMsg('Бүх асуултад хариулна уу.');
      return;
    }
    setErrorMsg('');
    onCompleteSurvey();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ratedCount = REAL_SUBJECTS.filter(
    (s) => typeof input.subjectRatings[s.id] === 'number'
  ).length;

  const favNames = input.favSubjects
    .map((id) => REAL_SUBJECTS.find((s) => s.id === id)?.name)
    .filter((n): n is string => Boolean(n));

  const eyeshNames = input.eyeshSubjects
    .map((id) => EYESH_SUBJECTS.find((e) => e.id === id)?.name)
    .filter((n): n is string => Boolean(n));

  const stepLabels = [
    '1. Бодит хичээл & ЭШ',
    '2. Бодит сонирхол',
    '3. Зан төлөв & Чадвар',
    '4. Бодит үр дүн',
  ];

  // SCREEN 0: Two-column desktop split (Value Prop + Student Profile Form)
  if (step === 0) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Editorial Intro & 3 Pillars */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-indigo-700 mb-2">
                Монголын ЕБС, ЭШ ба Хөдөлмөрийн зах зээлд суурилсан
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance leading-tight mb-3">
                Бодит Мэргэжил ба Их Сургууль Сонголтын Судалгаа
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Энэ судалгаа нь зөвхөн мөрөөдөл бус, чиний{' '}
                <span className="font-semibold text-slate-900">
                  үнэхээр дуртай хичээл, чаддаг зүйл, бодит сонирхол
                </span>{' '}
                болон Монгол Улсын хөдөлмөрийн зах зээлийн бодит эрэлт дээр үндэслэж тооцоолно.
              </p>

              {/* Auth / Draft Resume Callout */}
              {!user ? (
                <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Бүртгүүлнэ үү
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Google бүртгэлээрээ нэвтэрснээр дундаас нь орхисон ч таны хариултууд болон өмнөх үр дүнгүүд устахгүй.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <span>Google-ээр нэвтрэх</span>
                  </button>
                </div>
              ) : (
                draft &&
                draft.currentStep > 0 && (
                  <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-indigo-950">
                        Танд өмнө нь дутуу үлдээсэн судалгаа байна ({draft.currentStep}-р хэсэг)
                      </p>
                      <p className="text-xs sm:text-sm text-indigo-900/80 mt-0.5">
                        {draft.aimag ? `${draft.aimag} · ` : ''}
                        {draft.studentGrade || 'Анги сонгоогүй'} — орхисон газраасаа шууд үргэлжлүүлж болно.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onResumeDraft}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Үргэлжлүүлэх</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                )
              )}
            </div>

            {/* 3-Step Roadmap */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
              <div>
                <p className="font-mono-num text-xs font-bold text-indigo-700 mb-1">
                  01 / ХИЧЭЭЛ
                </p>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  ЕБС-ийн бодит 12 хичээл
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Дуртай хичээл, дүнгийн түвшин болон ЭШ өгөх хичээлээ сонгоно.
                </p>
              </div>
              <div>
                <p className="font-mono-num text-xs font-bold text-indigo-700 mb-1">
                  02 / СОНИРХОЛ
                </p>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  Бодит хобби & орчин
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Амьдрал дээр яг юу хийх дуртай, ямар орчинд ажиллахыг тодорхойлно.
                </p>
              </div>
              <div>
                <p className="font-mono-num text-xs font-bold text-indigo-700 mb-1">
                  03 / ҮР ДҮН
                </p>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  ЭШ & Сургуулийн зөвлөмж
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Монголын тохирох их сургууль, коллеж ба зах зээлийн бодит байдал.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Student Demographic Form */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Сурагчийн мэдээлэл
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                Таны байршилд ойр их, дээд сургууль, коллежийн зөвлөмжийг гаргахад ашиглагдана.
              </p>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="studentName"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Сурагчийн нэр (заавал биш)
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    maxLength={120}
                    value={input.studentName}
                    onChange={(e) => {
                      setErrorMsg('');
                      onChangeInput((prev) => ({
                        ...prev,
                        studentName: e.target.value,
                      }));
                    }}
                    placeholder="Жишээ нь: Бат-Эрдэнэ"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studentGrade"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Анги <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="studentGrade"
                    value={input.studentGrade}
                    onChange={(e) => {
                      setErrorMsg('');
                      onChangeInput((prev) => ({
                        ...prev,
                        studentGrade: e.target.value,
                      }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
                  >
                    <option value="">Сонгох...</option>
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="aimagSelect"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Аймаг / Нийслэл <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="aimagSelect"
                    value={input.aimag}
                    onChange={(e) => {
                      setErrorMsg('');
                      onChangeInput((prev) => ({
                        ...prev,
                        aimag: e.target.value,
                        soum: '',
                      }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
                  >
                    <option value="">Аймаг эсвэл хот сонгох...</option>
                    {Object.keys(MONGOLIA_LOCATIONS).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="soumSelect"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Сум / Дүүрэг <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="soumSelect"
                    disabled={!input.aimag}
                    value={input.soum}
                    onChange={(e) => {
                      setErrorMsg('');
                      onChangeInput((prev) => ({ ...prev, soum: e.target.value }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {!input.aimag
                        ? 'Эхлээд аймаг/хотоо сонгоно уу'
                        : input.aimag === 'Улаанбаатар хот'
                        ? 'Дүүрэг сонгох...'
                        : 'Сум сонгох...'}
                    </option>
                    {soums.map((s) => (
                      <option key={s} value={s}>
                        {input.aimag === 'Улаанбаатар хот' ? s : `${s} сум`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {errorMsg && (
                <p className="mt-4 text-sm font-semibold text-red-600">{errorMsg}</p>
              )}
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
            >
              <span>Судалгаа эхлүүлэх</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STEPS 1-3: Two-Zone Workspace (Main Stage + Sticky Live Summary Rail)
  return (
    <div className="space-y-6">
      {/* Top Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs sm:text-sm font-semibold">
          {stepLabels.map((lbl, idx) => {
            const sNum = idx + 1;
            const isDone = sNum < step;
            const isActive = sNum === step;
            return (
              <span
                key={lbl}
                className={
                  isActive
                    ? 'text-indigo-700'
                    : isDone
                    ? 'text-emerald-700'
                    : 'text-slate-400'
                }
              >
                {lbl}
              </span>
            );
          })}
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-700 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive Stage (8 cols) */}
        <div className="lg:col-span-8">
          {/* SCREEN 1: Real Subjects & Exams */}
          {step === 1 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  1-р хэсэг: Хичээлийн бодит үнэлгээ
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Өөрийнхөө сурлагын бодит байдлаар үнэн зөв тэмдэглээрэй. Энэ нь чамд хуурамч биш, бодит тохирох мэргэжил гаргахад хамгийн чухал.
                </p>
              </div>

              {/* 1A: 12 Subjects Matrix */}
              <div className="border border-slate-200 rounded-xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-base font-bold text-slate-900">
                    1А. Хичээл бүр дээрх бодит сонирхол ба сурлагын түвшин
                  </h3>
                  <span className="font-mono-num text-xs font-semibold text-slate-600">
                    {ratedCount}/12 үнэлсэн
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mb-4">
                  Хичээл бүрийн ард тохирох нэгийг сонгоно уу.
                </p>

                <div className="divide-y divide-slate-100">
                  {REAL_SUBJECTS.map((sub) => {
                    const selectedVal = input.subjectRatings[sub.id];
                    const isUnanswered = errorMsg && typeof selectedVal !== 'number';
                    return (
                      <div
                        key={sub.id}
                        className={`py-3 px-2 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 ${
                          isUnanswered ? 'bg-red-50/70 rounded-lg' : ''
                        }`}
                      >
                        <span className="text-sm font-semibold text-slate-800">
                          {sub.name}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {SUBJECT_LEVELS.map((lvl) => {
                            const active = selectedVal === lvl.val;
                            return (
                              <button
                                key={lvl.val}
                                type="button"
                                onClick={() => {
                                  setErrorMsg('');
                                  onChangeInput((prev) => ({
                                    ...prev,
                                    subjectRatings: {
                                      ...prev.subjectRatings,
                                      [sub.id]: lvl.val,
                                    },
                                  }));
                                }}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'bg-indigo-700 border-indigo-700 text-white'
                                    : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-500 hover:text-indigo-700'
                                }`}
                              >
                                {lvl.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 1B: Favorite Subjects */}
              <div className="border border-slate-200 rounded-xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-base font-bold text-slate-900">
                    1Б. Хамгийн их ДУРТАЙ 1–4 хичээлээ сонгоно уу{' '}
                    <span className="text-red-600">*</span>
                  </h3>
                  <span className="font-mono-num text-xs font-semibold text-slate-600">
                    {input.favSubjects.length}/4
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mb-4">
                  Зөвхөн дүн сайн гэхээс гадна суугаад хийхэд уйдахгүй, сонирхолтой санагддаг хичээлүүдээ дарна уу.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {REAL_SUBJECTS.map((sub) => {
                    const checked = input.favSubjects.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleToggleCheckbox('favSubjects', sub.id, 4)}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            checked
                              ? 'bg-indigo-700 border-indigo-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>{sub.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1C: EYESH Subjects */}
              <div className="border border-slate-200 rounded-xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-base font-bold text-slate-900">
                    1В. Элсэлтийн шалгалт (ЭШ) өгөхөд хамгийн итгэлтэй 1–3 хичээл{' '}
                    <span className="text-red-600">*</span>
                  </h3>
                  <span className="font-mono-num text-xs font-semibold text-slate-600">
                    {input.eyeshSubjects.length}/3
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mb-4">
                  Боловсролын Үнэлгээний Төвийн албан ёсны 10 хичээлээс бэлдэж чадах 1–3 хичээлээ сонгоно уу.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {EYESH_SUBJECTS.map((sub) => {
                    const checked = input.eyeshSubjects.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleToggleCheckbox('eyeshSubjects', sub.id, 3)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            checked
                              ? 'bg-indigo-700 border-indigo-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>{sub.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {limitNotice && (
                <p className="text-sm font-semibold text-amber-700">{limitNotice}</p>
              )}
              {errorMsg && (
                <p className="text-sm font-semibold text-red-600">{errorMsg}</p>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    onChangeStep(0);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Буцах</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNext(1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Дараагийн хэсэг</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 2: Real Interests & Work Environment */}
          {step === 2 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  2-р хэсэг: Бодит сонирхол ба ажлын орчин
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Мэргэжил гэдэг өдөр бүр 8 цаг хийдэг ажил. Чи бодит амьдрал дээр яг юу хийх дуртай вэ?
                </p>
              </div>

              {/* 2A: Hobbies */}
              <div className="border border-slate-200 rounded-xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-base font-bold text-slate-900">
                    2А. Бодит амьдрал дээр сонирхдог зүйлсээ сонго (2–6 ширхэг){' '}
                    <span className="text-red-600">*</span>
                  </h3>
                  <span className="font-mono-num text-xs font-semibold text-slate-600">
                    {input.hobbies.length}/6
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mb-4">
                  Үнэхээр хийж үзмээр санагддаг эсвэл одоо хийдэг зүйлсээ сонгоорой.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {REAL_HOBBIES.map((h) => {
                    const checked = input.hobbies.includes(h.id);
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => handleToggleCheckbox('hobbies', h.id, 6)}
                        className={`flex items-start gap-2.5 px-3.5 py-3 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 mt-0.5 rounded flex items-center justify-center shrink-0 border ${
                            checked
                              ? 'bg-indigo-700 border-indigo-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>{h.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2B: Work Environment */}
              <div className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-5">
                <h3 className="text-base font-bold text-slate-900">
                  2Б. Ирээдүйд ямар орчинд ажиллавал чи хамгийн жаргалтай байх вэ?{' '}
                  <span className="text-red-600">*</span>
                </h3>

                {WORK_ENV_QUESTIONS.map((q) => {
                  const currentVal =
                    q.id === 'envType' ? input.envType : input.stability;
                  return (
                    <div key={q.id} className="space-y-2.5">
                      <p className="text-sm font-bold text-slate-900">{q.title}</p>
                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt) => {
                          const active = currentVal === opt.val;
                          return (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => {
                                setErrorMsg('');
                                onChangeInput((prev) => ({
                                  ...prev,
                                  [q.id]: opt.val,
                                }));
                              }}
                              className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-indigo-50 border-indigo-600'
                                  : 'bg-white border-slate-300 hover:border-indigo-400'
                              }`}
                            >
                              <p
                                className={`text-sm font-bold ${
                                  active ? 'text-indigo-900' : 'text-slate-900'
                                }`}
                              >
                                {opt.title}
                              </p>
                              {opt.desc && (
                                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                  {opt.desc}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {limitNotice && (
                <p className="text-sm font-semibold text-amber-700">{limitNotice}</p>
              )}
              {errorMsg && (
                <p className="text-sm font-semibold text-red-600">{errorMsg}</p>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    onChangeStep(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Буцах</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNext(2)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Дараагийн хэсэг</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 3: Behavior & Strengths */}
          {step === 3 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  3-р хэсэг: Бодит зан төлөв ба чадвар
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Дараах бодит нөхцөл байдалд чи ихэвчлэн яаж ханддаг вэ?
                </p>
              </div>

              <div className="space-y-5">
                {BEHAVIOR_QUESTIONS.map((q) => {
                  const currentVal = input[q.id as keyof SurveyInput] as string;
                  return (
                    <div
                      key={q.id}
                      className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3"
                    >
                      <p className="text-sm sm:text-base font-bold text-slate-900">
                        {q.title}
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt) => {
                          const active = currentVal === opt.val;
                          return (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => {
                                setErrorMsg('');
                                onChangeInput((prev) => ({
                                  ...prev,
                                  [q.id]: opt.val,
                                }));
                              }}
                              className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-indigo-50 border-indigo-600'
                                  : 'bg-white border-slate-300 hover:border-indigo-400'
                              }`}
                            >
                              <p
                                className={`text-sm font-bold ${
                                  active ? 'text-indigo-900' : 'text-slate-900'
                                }`}
                              >
                                {opt.title}
                              </p>
                              {opt.desc && (
                                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                  {opt.desc}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {errorMsg && (
                <p className="text-sm font-semibold text-red-600">{errorMsg}</p>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    onChangeStep(2);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Буцах</span>
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Бодит үр дүн гаргах</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Live Summary Rail (4 cols) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 lg:sticky lg:top-24 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              Таны сонголтын товчоо
            </h3>
            <span className="font-mono-num text-xs font-semibold text-indigo-700">
              Алхам {step}/3
            </span>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5 text-slate-700">
              <GraduationCap className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">
                  {input.studentName ? input.studentName : 'Сурагч'} · {input.studentGrade}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-slate-700">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p>
                {input.aimag}, {formatSoumLabel(input.aimag, input.soum)}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Хичээлийн үнэлгээ</span>
              <span className="font-mono-num font-bold text-slate-900">
                {ratedCount}/12
              </span>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Дуртай хичээл:</p>
              <p className="font-medium text-slate-800">
                {favNames.length > 0 ? favNames.join(', ') : 'Сонгоогүй байна'}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">ЭШ-ийн хичээл:</p>
              <p className="font-medium text-slate-800">
                {eyeshNames.length > 0 ? eyeshNames.join(', ') : 'Сонгоогүй байна'}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-500">Сонгосон сонирхол</span>
              <span className="font-mono-num font-bold text-slate-900">
                {input.hobbies.length} ширхэг
              </span>
            </div>
          </div>

          {/* Real Firestore Sync Indicator */}
          <div className="pt-3 border-t border-slate-100">
            {user ? (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                {draftSaveState === 'saving' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-indigo-700 animate-spin shrink-0" />
                    <span>Бүртгэлд хадгалж байна...</span>
                  </>
                ) : (
                  <>
                    <CloudCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Таны бүртгэлд автоматаар хадгалагдаж байна</span>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  Явцаа хадгалаад дараа үргэлжлүүлэх бол нэвтэрнэ үү.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>Google-ээр нэвтрэх</span>
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};