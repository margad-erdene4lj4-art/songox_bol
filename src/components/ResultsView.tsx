import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Copy, Printer, RotateCcw, Save, LogIn, AlertTriangle } from 'lucide-react';
import {
  EvaluatedCareer,
  EYESH_SUBJECTS,
  formatSoumLabel,
  REAL_HOBBIES,
  REAL_SUBJECTS,
  REGIONAL_UNI_TIPS,
  SurveyInput,
} from '../data/surveyData';

interface ResultsViewProps {
  input: SurveyInput;
  topCareers: EvaluatedCareer[];
  user: User | null;
  submissionId: string | null;
  initialNote?: string;
  isSavingResult: boolean;
  onSaveNote?: (submissionId: string, note: string) => Promise<void>;
  onSignInToSave: () => void;
  onResetSurvey: () => void;
  onViewHistory: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  input,
  topCareers,
  user,
  submissionId,
  initialNote = '',
  isSavingResult,
  onSaveNote,
  onSignInToSave,
  onResetSurvey,
  onViewHistory,
}) => {
  const [copied, setCopied] = useState(false);
  const [noteText, setNoteText] = useState(initialNote);
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const greeting = input.studentName.trim() ? input.studentName.trim() : 'Эрхэм сурагч';
  const soumLabel = formatSoumLabel(input.aimag, input.soum);

  const favNames = input.favSubjects
    .map((id) => REAL_SUBJECTS.find((s) => s.id === id)?.name)
    .filter((n): n is string => Boolean(n));
  const eyeshNames = input.eyeshSubjects
    .map((id) => EYESH_SUBJECTS.find((e) => e.id === id)?.name)
    .filter((n): n is string => Boolean(n));
  const hobbyLabels = input.hobbies
    .map((hid) => REAL_HOBBIES.find((h) => h.id === hid)?.label)
    .filter((n): n is string => Boolean(n));

  const regionalTips = REGIONAL_UNI_TIPS[input.aimag];

  const handleCopy = () => {
    const text =
      `БОДИТ МЭРГЭЖИЛ СОНГОЛТЫН ҮР ДҮН\n` +
      `Сурагч: ${greeting} (${input.studentGrade})\n` +
      `Хаяг: ${input.aimag}, ${soumLabel}\n` +
      `Дуртай хичээл: ${favNames.join(', ')}\n` +
      `ЭШ өгөх хичээл: ${eyeshNames.join(', ')}\n\n` +
      `ТОХИРСОН 3 МЭРГЭЖИЛ:\n` +
      topCareers
        .map(
          (c, idx) =>
            `${idx + 1}. ${c.title} (${c.percent}%)\n   - ЭШ: ${c.eyeshText}\n   - Шалтгаан: ${c.reasons.join(' ')}\n   - Сургууль: ${c.universities[0]}`
        )
        .join('\n\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleSaveNote = async () => {
    if (!submissionId || !onSaveNote) return;
    setNoteStatus('saving');
    try {
      await onSaveNote(submissionId, noteText);
      setNoteStatus('saved');
      setTimeout(() => setNoteStatus('idle'), 2500);
    } catch {
      setNoteStatus('error');
    }
  };

  const isYoung = input.studentGrade.includes('6–8') || input.studentGrade.includes('9');

  return (
    <div className="space-y-6">
      {/* Guest Save Callout or Saved Confirmation */}
      {!user ? (
        <div className="no-print bg-indigo-50 border border-indigo-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-indigo-950">
              Үр дүнгээ өөрийн бүртгэлд хадгалж үлдээх үү?
            </h3>
            <p className="text-xs sm:text-sm text-indigo-900/80 mt-0.5">
              Google бүртгэлээрээ нэвтэрснээр энэ үр дүн болон тэмдэглэл таны түүхэнд хадгалагдаж, дараа орж ирэхэд бэлэн байна.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignInToSave}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Нэвтэрч хадгалах</span>
          </button>
        </div>
      ) : (
        <div className="no-print bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-900">
            <Check className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {isSavingResult
                ? 'Таны үр дүнг өгөгдлийн санд хадгалж байна...'
                : 'Энэ судалгааны үр дүн таны бүртгэлд хадгалагдсан.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onViewHistory}
            className="text-xs sm:text-sm font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950 whitespace-nowrap cursor-pointer"
          >
            Хадгалсан түүх харах
          </button>
        </div>
      )}

      {/* Result Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8">
        <p className="text-xs font-medium text-sky-300 mb-2">
          Бодит өгөгдөлд суурилсан дүгнэлт
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
          {greeting} ({input.studentGrade}) — Чиний бодит дүгнэлт
        </h2>
        <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl leading-relaxed">
          Хэт ерөнхий таамаг бус, чиний яг сонгосон дуртай хичээл, ЭШ өгөх хичээл, бодит сонирхол ба зан төлөв дээр тулгуурлан хамгийн бодитой 3 чиглэлийг гаргалаа.
        </p>
        <div className="mt-4 pt-4 border-t border-slate-700/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300">
          <span>
            {input.aimag}, {soumLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>Дуртай хичээл: {favNames.join(', ')}</span>
          <span aria-hidden="true">·</span>
          <span>ЭШ хичээл: {eyeshNames.join(', ')}</span>
        </div>
      </div>

      {/* Top 3 Careers */}
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Тохирлын харьцуулалт
          </h3>
          <div className="space-y-3">
            {topCareers.map((c, idx) => (
              <div key={c.id} className="space-y-1">
                <div className="flex items-center justify-between gap-4 text-xs sm:text-sm">
                  <span className="font-semibold text-slate-800 truncate">
                    0{idx + 1}. {c.title}
                  </span>
                  <span className="font-mono-num font-bold text-slate-900 shrink-0">
                    {c.percent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? 'bg-indigo-700' : idx === 1 ? 'bg-sky-600' : 'bg-slate-400'
                    }`}
                    style={{ width: `${c.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-slate-900">
          Чиний бодит өгөгдөлд хамгийн их тохирсон 3 мэргэжил
        </h3>

        {topCareers.map((c, idx) => (
          <div
            key={c.id}
            className={`bg-white rounded-2xl p-5 sm:p-6 border ${
              idx === 0 ? 'border-indigo-600 shadow-sm' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
              <div>
                <p
                  className={`text-xs font-bold mb-1 ${
                    idx === 0 ? 'text-indigo-700' : 'text-slate-500'
                  }`}
                >
                  {idx === 0
                    ? '01. Хамгийн бодит тохирол'
                    : idx === 1
                    ? '02. Хоёр дахь сонголт'
                    : '03. Гурав дахь сонголт'}
                </p>
                <h4 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {c.title}
                </h4>
              </div>
              <div className="font-mono-num text-base font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 self-start">
                {c.percent}% тохирно
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-700 mb-4 leading-relaxed">
              {c.desc}
            </p>

            {/* Reasons */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 mb-3">
              <p className="text-sm font-bold text-emerald-900 mb-1.5">
                Яг чиний хариулт дээр үндэслэсэн шалтгаан:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-emerald-950">
                {c.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            {/* Warnings */}
            {c.warnings.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 mb-3 flex items-start gap-2.5 text-sm text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Шударга анхааруулга: </span>
                  {c.warnings.join(' ')}
                </div>
              </div>
            )}

            {/* Meta Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-4 mb-3 text-sm">
              <div>
                <p className="font-bold text-slate-900 mb-1">ЭШ-ийн бодит шаардлага:</p>
                <p className="text-slate-700">{c.eyeshText}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-1">
                  Монголын зах зээлийн бодит байдал (2026):
                </p>
                <p className="text-slate-700">{c.marketReality}</p>
              </div>
            </div>

            {/* Universities */}
            <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-4">
              <p className="text-sm font-bold text-sky-900 mb-2">
                Суралцахад тохиромжтой Монголын их, дээд сургууль / коллеж:
              </p>
              <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-5">
                {c.universities.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Regional Advice */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-bold text-emerald-950 mb-2">
          Байршлын зөвлөмж: {input.aimag}, {soumLabel}
        </h3>
        {input.aimag === 'Улаанбаатар хот' ? (
          <p className="text-sm text-emerald-950 leading-relaxed">
            {regionalTips?.[0]}
          </p>
        ) : regionalTips ? (
          <div className="text-sm text-emerald-950 space-y-2">
            <p>
              Улаанбаатар хотоос гадна өөрийн аймагтаа дараах сургууль, коллежийг судалж болно:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              {regionalTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
            <p className="text-xs sm:text-sm text-emerald-900 pt-1">
              Зөвлөгөө: Хэрэв Улаанбаатарт суралцах бол Боловсролын Зээлийн Сангийн тэтгэлэг, оюутны дотуур байр, мөн аймгийн орон нутгийн тэтгэлгүүдийг эртнээс судлаарай.
            </p>
          </div>
        ) : (
          <p className="text-sm text-emerald-950 leading-relaxed">
            Таны аймагтай ойр зэргэлдээ аймгуудын (Дархан-Уул, Орхон, Ховд, Завхан, Дорнод, Архангай, Говь-Алтай, Дорноговь) улсын сургуулийн салбарууд болон Улаанбаатар хотын их сургуулиудад оюутны дотуур байр, Боловсролын Зээлийн Сангийн дэмжлэгтэйгээр суралцах боломжтой.
          </p>
        )}
      </div>

      {/* Summary & Next Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Чиний сонгосон бодит суурь
          </h3>
          <div className="space-y-2.5 text-sm text-slate-700">
            <p>
              <span className="font-semibold text-slate-900">Дуртай хичээлүүд: </span>
              {favNames.join(', ')}
            </p>
            <p>
              <span className="font-semibold text-slate-900">ЭШ өгөх хичээлүүд: </span>
              {eyeshNames.join(', ')}
            </p>
            <div>
              <p className="font-semibold text-slate-900 mb-1">Сонгосон сонирхол:</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {hobbyLabels.map((lbl, i) => (
                  <li key={i}>{lbl}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Бодит зөвлөмж (Дараагийн алхам)
          </h3>
          <ul className="list-disc pl-5 space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <li>
              <span className="font-semibold text-slate-900">Суурь хичээл ба ЭШ: </span>
              {isYoung ? 'Одооноос' : 'Яаралтай'}{' '}
              <span className="font-semibold text-slate-900">
                {topCareers[0]?.eyeshText}
              </span>{' '}
              дээр төвлөрч давтлага хий. Заавал өгдөг Монгол хэл бичгийн шалгалт (МХБШ)-аа мөн бэлдээрэй.
            </li>
            <li>
              {input.studyHabit === 'practical' ? (
                <>
                  Чи онолоос илүү практик ур чадвар хурдан эзэмших сонирхолтой тул{' '}
                  <span className="font-semibold text-slate-900">
                    ШУТИС-КООСЭН, Шинэ Монгол КООСЭН эсвэл Политехник коллежүүдийг
                  </span>{' '}
                  (9-р ангиас ч элсдэг) заавал судлаарай.
                </>
              ) : (
                'Их сургуульд орохын өмнө өөрийн сонирхсон чиглэлийн (жишээ нь эмч, инженер, код, дизайн) хүнтэй 1 өдөр ярилцаж эсвэл бодит ажлын өдөр хэрхэн өнгөрдгийг судлаарай.'
              )}
            </li>
            <li>
              <span className="font-semibold text-slate-900">Тэтгэлэг судлах: </span>
              Сонгосон мэргэжил чинь Засгийн газрын &ldquo;Тэргүүлэх эрэлттэй мэргэжил&rdquo; (Багш, Сувилахуй, Инженер, ХАА гэх мэт) ангилалд ордог эсэхийг Боловсролын Зээлийн Сангаас шалгаарай.
            </li>
          </ul>
        </div>
      </div>

      {/* Personal Note Editor (if saved to Firestore) */}
      {user && submissionId && onSaveNote && (
        <div className="no-print bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label htmlFor="personalNote" className="text-sm font-bold text-slate-900">
              Миний хувийн тэмдэглэл (Өөртөө үлдээх санамж)
            </label>
            <span className="text-xs font-mono-num text-slate-500">
              {noteText.length}/500
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Энэ үр дүнтэй холбоотой бодол, бэлдэх хичээл, эсвэл сонирхсон сургуулиа энд бичээд хадгалбал дараа нэвтэрч ороход тань хэвээр байх болно.
          </p>
          <textarea
            id="personalNote"
            rows={3}
            maxLength={500}
            value={noteText}
            onChange={(e) => {
              setNoteText(e.target.value);
              if (noteStatus !== 'idle') setNoteStatus('idle');
            }}
            placeholder="Жишээ нь: Математик, Англи хэл дээрээ түлхүү бэлдээд МУИС болон ШУТИС-ийн элсэлтийн босгыг шалгана..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-600">
              {noteStatus === 'saved' && 'Тэмдэглэл өгөгдлийн санд хадгалагдлаа.'}
              {noteStatus === 'error' && 'Тэмдэглэл хадгалахад алдаа гарлаа.'}
            </span>
            <button
              type="button"
              onClick={handleSaveNote}
              disabled={noteStatus === 'saving'}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{noteStatus === 'saving' ? 'Хадгалж байна...' : 'Тэмдэглэл хадгалах'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResetSurvey}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Дахин бөглөх</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-indigo-600 hover:text-indigo-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Хуулагдлаа' : 'Үр дүн хуулах'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Хэвлэх / PDF хадгалах</span>
        </button>
      </div>
    </div>
  );
};
