import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  EvaluatedCareer,
  REAL_SUBJECTS,
  SurveyInput,
} from '../data/surveyData';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  studentName: string;
  studentGrade: string;
  aimag: string;
  soum: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SurveyDraftRecord extends SurveyInput {
  userId: string;
  currentStep: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SurveySubmissionRecord extends SurveyInput {
  id: string;
  userId: string;
  status: 'completed';
  topCareerIds: string[];
  topCareerPercents: number[];
  note: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const VALID_SUBJECT_IDS = new Set(REAL_SUBJECTS.map((s) => s.id));

function clampStr(val: string | undefined | null, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

function sanitizeSubjectRatings(ratings: Record<string, number>): Record<string, number> {
  const clean: Record<string, number> = {};
  Object.entries(ratings || {}).forEach(([k, v]) => {
    if (VALID_SUBJECT_IDS.has(k) && Number.isInteger(v) && v >= 0 && v <= 3) {
      clean[k] = v;
    }
  });
  return clean;
}

function sanitizeStringArray(arr: string[], maxItems: number): string[] {
  return (arr || [])
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 40))
    .slice(0, maxItems);
}

export async function ensureUserProfile(user: User): Promise<UserProfileRecord | null> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName: clampStr(user.displayName, 120),
        email: clampStr(user.email, 160),
        studentName: clampStr(user.displayName, 120),
        studentGrade: '',
        aimag: '',
        soum: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      const createdSnap = await getDoc(ref);
      return createdSnap.exists() ? (createdSnap.data() as UserProfileRecord) : null;
    }
    return snap.data() as UserProfileRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfileContext(
  uid: string,
  meta: {
    studentName: string;
    studentGrade: string;
    aimag: string;
    soum: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      studentName: clampStr(meta.studentName, 120),
      studentGrade: clampStr(meta.studentGrade, 40),
      aimag: clampStr(meta.aimag, 60),
      soum: clampStr(meta.soum, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToDraft(
  uid: string,
  onData: (draft: SurveyDraftRecord | null) => void
): () => void {
  const path = `users/${uid}/drafts/current`;
  const ref = doc(db, 'users', uid, 'drafts', 'current');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as SurveyDraftRecord);
      } else {
        onData(null);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveDraft(
  uid: string,
  currentStep: number,
  input: SurveyInput
): Promise<void> {
  const path = `users/${uid}/drafts/current`;
  const ref = doc(db, 'users', uid, 'drafts', 'current');
  const clampedStep = Math.max(0, Math.min(4, Math.round(currentStep)));

  const basePayload = {
    userId: uid,
    currentStep: clampedStep,
    studentName: clampStr(input.studentName, 120),
    studentGrade: clampStr(input.studentGrade, 40),
    aimag: clampStr(input.aimag, 60),
    soum: clampStr(input.soum, 60),
    subjectRatings: sanitizeSubjectRatings(input.subjectRatings),
    favSubjects: sanitizeStringArray(input.favSubjects, 4),
    eyeshSubjects: sanitizeStringArray(input.eyeshSubjects, 3),
    hobbies: sanitizeStringArray(input.hobbies, 6),
    envType: clampStr(input.envType, 30),
    stability: clampStr(input.stability, 30),
    problemSolve: clampStr(input.problemSolve, 30),
    teamRole: clampStr(input.teamRole, 30),
    strength: clampStr(input.strength, 30),
    studyHabit: clampStr(input.studyHabit, 30),
  };

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...basePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        currentStep: basePayload.currentStep,
        studentName: basePayload.studentName,
        studentGrade: basePayload.studentGrade,
        aimag: basePayload.aimag,
        soum: basePayload.soum,
        subjectRatings: basePayload.subjectRatings,
        favSubjects: basePayload.favSubjects,
        eyeshSubjects: basePayload.eyeshSubjects,
        hobbies: basePayload.hobbies,
        envType: basePayload.envType,
        stability: basePayload.stability,
        problemSolve: basePayload.problemSolve,
        teamRole: basePayload.teamRole,
        strength: basePayload.strength,
        studyHabit: basePayload.studyHabit,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function clearDraft(uid: string): Promise<void> {
  const path = `users/${uid}/drafts/current`;
  const ref = doc(db, 'users', uid, 'drafts', 'current');
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToSubmissions(
  uid: string,
  onData: (items: SurveySubmissionRecord[]) => void
): () => void {
  const path = `users/${uid}/submissions`;
  const q = query(collection(db, 'users', uid, 'submissions'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const records: SurveySubmissionRecord[] = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<SurveySubmissionRecord, 'id'>),
        id: d.id,
      }));
      records.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? 0;
        const tb = b.createdAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(records);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveSubmission(
  uid: string,
  input: SurveyInput,
  top3: EvaluatedCareer[],
  note = ''
): Promise<string> {
  const colRef = collection(db, 'users', uid, 'submissions');
  const newDocRef = doc(colRef);
  const path = `users/${uid}/submissions/${newDocRef.id}`;

  const topCareerIds = top3.slice(0, 3).map((c) => clampStr(c.id, 40));
  const topCareerPercents = top3
    .slice(0, 3)
    .map((c) => Math.max(0, Math.min(100, Math.round(c.percent))));

  const payload = {
    userId: uid,
    status: 'completed' as const,
    studentName: clampStr(input.studentName, 120),
    studentGrade: clampStr(input.studentGrade, 40),
    aimag: clampStr(input.aimag, 60),
    soum: clampStr(input.soum, 60),
    subjectRatings: sanitizeSubjectRatings(input.subjectRatings),
    favSubjects: sanitizeStringArray(input.favSubjects, 4),
    eyeshSubjects: sanitizeStringArray(input.eyeshSubjects, 3),
    hobbies: sanitizeStringArray(input.hobbies, 6),
    envType: clampStr(input.envType, 30),
    stability: clampStr(input.stability, 30),
    problemSolve: clampStr(input.problemSolve, 30),
    teamRole: clampStr(input.teamRole, 30),
    strength: clampStr(input.strength, 30),
    studyHabit: clampStr(input.studyHabit, 30),
    topCareerIds,
    topCareerPercents,
    note: clampStr(note, 500),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(newDocRef, payload);
    await updateUserProfileContext(uid, {
      studentName: payload.studentName,
      studentGrade: payload.studentGrade,
      aimag: payload.aimag,
      soum: payload.soum,
    });
    return newDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSubmissionNote(
  uid: string,
  submissionId: string,
  note: string
): Promise<void> {
  const path = `users/${uid}/submissions/${submissionId}`;
  const ref = doc(db, 'users', uid, 'submissions', submissionId);
  try {
    await updateDoc(ref, {
      note: clampStr(note, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubmission(uid: string, submissionId: string): Promise<void> {
  const path = `users/${uid}/submissions/${submissionId}`;
  const ref = doc(db, 'users', uid, 'submissions', submissionId);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
