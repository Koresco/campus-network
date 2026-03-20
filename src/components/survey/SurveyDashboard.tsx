'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';

interface SurveyMeta {
  id: string;
  projectName: string;
  clientName: string;
  date: string;
  currentStep: number;
  updatedAt: string;
}

const SURVEYS_INDEX_KEY = 'netsite_surveys_v1';

function generateId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export default function SurveyDashboard() {
  const router = useRouter();
  const [surveys, setSurveys] = useState<SurveyMeta[]>([]);
  const [search, setSearch] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SURVEYS_INDEX_KEY);
      if (stored) setSurveys(JSON.parse(stored));
    } catch {}
    setLoaded(true);
  }, []);

  const filtered = surveys.filter(
    (s) =>
      s.projectName.toLowerCase().includes(search.toLowerCase()) ||
      s.clientName.toLowerCase().includes(search.toLowerCase()),
  );

  const startNewSurvey = () => {
    const id = generateId();
    router.push(`/survey/${id}`);
  };

  const openSurvey = (id: string) => router.push(`/survey/${id}`);

  const deleteSurvey = (id: string) => {
    if (!confirm('Delete this survey draft? This cannot be undone.')) return;
    const updated = surveys.filter((s) => s.id !== id);
    setSurveys(updated);
    try {
      localStorage.setItem(SURVEYS_INDEX_KEY, JSON.stringify(updated));
      localStorage.removeItem(`netsite_survey_${id}`);
    } catch {}
  };

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  return (
    <div className="min-h-screen bg-[#f0f2f8] flex flex-col">
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 shadow-md" style={{ backgroundColor: '#333399' }}>
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
                <path d="M1.41 9C5.56 4.83 11.45 2.5 12 2.5s6.44 2.33 10.59 6.5M4.83 12.42C7.17 10.06 9.5 8.5 12 8.5s4.83 1.56 7.17 3.92M8.29 15.88C9.63 14.52 10.79 13.5 12 13.5s2.37 1.02 3.71 2.38M12 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
              </svg>
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-none tracking-tight">NetSite</h1>
              <p className="text-white/60 text-[10px] font-semibold tracking-widest mt-0.5">
                FIELD SURVEYOR V1.0
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            title="Sign out"
            className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
          </button>
        </div>
      </header>

      <div className="max-w-md mx-auto w-full px-4 py-5 flex flex-col flex-1 pb-28">
        {/* ── Search ── */}
        <div className="relative mb-4">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search surveys..."
            className="w-full bg-white border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 shadow-sm"
            style={{ '--tw-ring-color': '#333399' + '40' } as React.CSSProperties}
          />
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">
              Surveys
            </p>
            <p className="text-3xl font-extrabold" style={{ color: '#333399' }}>
              {surveys.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">
              Storage
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <svg
                className="w-4 h-4 text-blue-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
                />
              </svg>
              <span className="text-sm font-semibold text-gray-700">Local Only</span>
            </div>
          </div>
        </div>

        {/* ── Recent Drafts ── */}
        <div className="mb-2 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Recent Drafts
          </h2>
        </div>

        {!loaded ? (
          <div className="text-center py-10 text-gray-400 text-sm">Loading…</div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mb-5">
              <svg
                className="w-10 h-10 text-gray-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                />
              </svg>
            </div>
            <p className="text-gray-600 font-semibold text-sm">No surveys found.</p>
            <p className="text-gray-400 text-xs mt-1.5 max-w-[220px] leading-relaxed">
              Tap the plus button to start your first site survey.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {sorted.map((survey) => (
              <div
                key={survey.id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: '#33339918' }}
                >
                  <svg
                    className="w-5 h-5"
                    style={{ color: '#333399' }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <button
                  className="flex-1 min-w-0 text-left"
                  onClick={() => openSurvey(survey.id)}
                >
                  <p className="font-semibold text-sm text-gray-800 truncate">
                    {survey.projectName || 'Untitled Survey'}
                  </p>
                  <p className="text-xs text-gray-400 truncate mt-0.5">
                    {survey.clientName || 'No client'} · Step {survey.currentStep}/8 ·{' '}
                    {new Date(survey.updatedAt).toLocaleDateString()}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openSurvey(survey.id)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors"
                    style={{ color: '#333399', backgroundColor: '#33339912' }}
                  >
                    Continue
                  </button>
                  <button
                    onClick={() => deleteSurvey(survey.id)}
                    className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Fixed CTA ── */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#f0f2f8]/95 backdrop-blur-sm border-t border-gray-200 px-4 py-4 z-20">
        <div className="max-w-md mx-auto">
          <button
            onClick={startNewSurvey}
            className="w-full text-white font-bold py-4 rounded-2xl text-base shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
            style={{ backgroundColor: '#333399' }}
          >
            <span className="text-2xl font-light leading-none">+</span>
            Start New Survey
          </button>
        </div>
      </div>
    </div>
  );
}
