import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';
import { ArrowRight, LogIn, Trash2, FileText, Play } from 'lucide-react';
import { CAREERS, formatSoumLabel } from '../data/surveyData';
import { SurveyDraftRecord, SurveySubmissionRecord } from '../services/surveyPersistence';

interface SavedHistoryViewProps {
  user: User | null;
  draft: SurveyDraftRecord | null;
  submissions: SurveySubmissionRecord[];
  onSignIn: () => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onOpenSubmission: (submission: SurveySubmissionRecord) => void;
  onDeleteSubmission: (submissionId: string) => Promise<void>;
  onStartNewSurvey: () => void;
}

function formatDate(ts?: Timestamp): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Саяхан';
  const d = ts.toDate();
  return d.toLocaleString('mn-MN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SavedHistoryView: React.FC<SavedHistoryViewProps> = ({
  user,
  draft,
  submissions,
  onSignIn,
  onResumeDraft,
  onDiscardDraft,
  onOpenSubmission,
  onDeleteSubmission,
  onStartNewSurvey,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDiscardDraft, setConfirmDiscardDraft] = useState(false);

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
          Миний хадгалсан түүх ба ноорог
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mb-6 leading-relaxed">
          Та Google бүртгэлээрээ нэвтэрснээр бөглөж эхэлсэн судалгаагаа хадгалаад дараа үргэлжлүүлэх, мөн өмнө нь гаргасан бүх мэргэжлийн үр дүн болон хувийн тэмдэглэлээ хэзээ ч эргэн харах боломжтой.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Google-ээр нэвтэрч түүхээ харах</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Миний хадгалсан түүх
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {user.displayName || user.email} · Нийт {submissions.length} судалгаа хадгалагдсан
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNewSurvey}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>Шинэ судалгаа эхлүүлэх</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Saved Draft Section */}
      {draft && draft.currentStep > 0 && draft.currentStep < 4 && (
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-indigo-700 mb-1">
                Дутуу үлдээсэн судалгаа (Ноорог)
              </p>
              <h3 className="text-lg font-bold text-slate-900">
                {draft.currentStep}-р хэсэгт зогссон байна
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {draft.studentName ? `${draft.studentName} · ` : ''}
                {draft.studentGrade || 'Анги сонгоогүй'}
                {draft.aimag ? ` · ${draft.aimag}, ${formatSoumLabel(draft.aimag, draft.soum)}` : ''}
                {' · '}Хадгалсан: {formatDate(draft.updatedAt)}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onResumeDraft}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Үргэлжлүүлэх</span>
              </button>

              {confirmDiscardDraft ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDiscardDraft(false);
                      onDiscardDraft();
                    }}
                    className="px-3 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Тийм, устга
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDiscardDraft(false)}
                    className="px-2.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Болих
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDiscardDraft(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:text-red-600 hover:border-red-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Устгах</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completed Submissions List */}
      {submissions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <FileText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Одоогоор дуусгасан судалгаа алга
          </h3>
          <p className="text-sm text-slate-600 mb-5">
            Та эхний судалгаагаа бөглөж дуусгахад үр дүн тань автоматаар энд хадгалагдана.
          </p>
          <button
            type="button"
            onClick={onStartNewSurvey}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Судалгаа бөглөх</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const topItems = sub.topCareerIds.map((cid, idx) => {
              const def = CAREERS.find((c) => c.id === cid);
              return {
                title: def ? def.title : cid,
                percent: sub.topCareerPercents[idx] ?? 0,
              };
            });

            return (
              <div
                key={sub.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono-num">{formatDate(sub.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sub.studentGrade}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {sub.aimag}, {formatSoumLabel(sub.aimag, sub.soum)}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {sub.studentName ? `${sub.studentName} — ` : ''}
                      {topItems[0]?.title || 'Судалгааны үр дүн'}
                    </h3>

                    <div className="space-y-1 pt-1">
                      {topItems.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-4 text-sm text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg"
                        >
                          <span className="truncate">
                            {i + 1}. {item.title}
                          </span>
                          <span className="font-mono-num font-bold text-emerald-800 shrink-0">
                            {item.percent}%
                          </span>
                        </div>
                      ))}
                    </div>

                    {sub.note && (
                      <p className="text-xs sm:text-sm text-slate-600 pt-1">
                        <span className="font-semibold text-slate-800">Тэмдэглэл: </span>
                        {sub.note}
                      </p>
                    )}
                  </div>

                  <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenSubmission(sub)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Дэлгэрэнгүй үзэх</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {confirmDeleteId === sub.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteSubmission(sub.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg whitespace-nowrap cursor-pointer"
                        >
                          Устгах
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg whitespace-nowrap cursor-pointer"
                        >
                          Болих
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(sub.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Устгах</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
