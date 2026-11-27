import React, { useState } from 'react';
import { CAREERS, EYESH_SUBJECTS, MONGOLIA_LOCATIONS, REGIONAL_UNI_TIPS } from '../data/surveyData';
import { Search } from 'lucide-react';

export const UniversityGuideView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEyesh, setSelectedEyesh] = useState<string>('all');
  const [selectedAimag, setSelectedAimag] = useState<string>('Улаанбаатар хот');

  const filteredCareers = CAREERS.filter((c) => {
    const matchesSearch =
      !searchTerm.trim() ||
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.universities.some((u) => u.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesEyesh =
      selectedEyesh === 'all' || c.eyeshReq.includes(selectedEyesh);
    return matchesSearch && matchesEyesh;
  });

  const regionalTips = REGIONAL_UNI_TIPS[selectedAimag];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
          ЭШ-ийн шаардлага ба Монголын Их, Дээд Сургуулийн лавлах
        </h2>
        <p className="text-sm sm:text-base text-slate-600">
          Мэргэжил бүрийн ЭШ-ийн суурь хичээл, 2026 оны хөдөлмөрийн зах зээлийн бодит байдал болон аймаг орон нутагт суралцах боломжуудыг шүүж хараарай.
        </p>

        {/* Regional University Finder */}
        <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <label htmlFor="guideAimag" className="text-sm font-bold text-slate-900">
              Аймаг / Нийслэлийн их сургууль, коллеж харах:
            </label>
            <select
              id="guideAimag"
              value={selectedAimag}
              onChange={(e) => setSelectedAimag(e.target.value)}
              className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            >
              {Object.keys(MONGOLIA_LOCATIONS).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          {regionalTips ? (
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
              {regionalTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-700">
              Энэ аймагтай ойр зэргэлдээ аймгуудын (Дархан-Уул, Орхон, Ховд, Завхан, Дорнод, Архангай, Говь-Алтай, Дорноговь) улсын сургуулийн салбарууд болон Улаанбаатар хотын их сургуулиудад суралцах боломжтой.
            </p>
          )}
        </div>

        {/* Search and EYESH Filter */}
        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Мэргэжил эсвэл их сургуулийн нэрээр хайх (ж.нь МУИС, ШУТИС, эмч)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
            />
          </div>
          <select
            aria-label="ЭШ-ийн хичээлээр шүүх"
            value={selectedEyesh}
            onChange={(e) => setSelectedEyesh(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-600"
          >
            <option value="all">Бүх ЭШ хичээлээр ({CAREERS.length})</option>
            {EYESH_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                ЭШ: {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Career Cards */}
      <div className="grid grid-cols-1 gap-4">
        {filteredCareers.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
          >
            <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">
              {c.title}
            </h3>
            <p className="text-sm text-slate-600 mb-3">{c.desc}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm bg-slate-50 border border-slate-200/70 rounded-xl p-3.5 mb-3">
              <div>
                <p className="font-bold text-slate-900 mb-0.5">ЭШ шаардлага:</p>
                <p className="text-slate-700">{c.eyeshText}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-0.5">Зах зээлийн эрэлт (2026):</p>
                <p className="text-slate-700">{c.marketReality}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-sky-900 mb-1.5">
                Суралцаж болох сургуулиуд:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-800">
                {c.universities.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
        {filteredCareers.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
            Хайлтад тохирох мэргэжил олдсонгүй.
          </div>
        )}
      </div>
    </div>
  );
};
