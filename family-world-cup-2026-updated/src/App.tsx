import { useState, useEffect, useCallback, useMemo } from 'react';
import { useGameState } from './hooks/useGameState';
import { useRSSFeed } from './hooks/useRSSFeed';
import { useLiveScores, mergeResults } from './hooks/useLiveScores';
import { HomeView } from './components/HomeView';
import { DrawView } from './components/DrawView';
import { FamilyView } from './components/FamilyView';
import { ScheduleView } from './components/ScheduleView';
import { StandingsView } from './components/StandingsView';
import { ResultsView } from './components/ResultsView';
import { KnockoutView } from './components/KnockoutView';
import { NewsTicker } from './components/NewsTicker';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { TZS } from './timezones';

const TABS = [
  { id: 'home',      icon: '🏠', label: 'Home' },
  { id: 'draw',      icon: '🎰', label: 'The Draw' },
  { id: 'family',    icon: '👨‍👩‍👧‍👦', label: 'Family' },
  { id: 'schedule',  icon: '📅', label: 'Schedule' },
  { id: 'standings', icon: '📊', label: 'Tables' },
  { id: 'results',   icon: '✏️', label: 'Results' },
  { id: 'knockout',  icon: '🏆', label: 'Knockouts' },
];

export default function App() {
  const [tab, setTab] = useState('home');
  const [toast, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const newsItems = useRSSFeed();
  const live = useLiveScores(true);

  const {
    state, update, publish, publishing, publishError, livePublishedAt,
  } = useGameState();

  // Live scores flow into the tables/points automatically (manual entries win).
  const viewState = useMemo(
    () => ({ ...state, results: mergeResults(state.results, live.scores) }),
    [state, live.scores],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2200);
  }, []);

  useEffect(() => {
    if (publishError) showToast(`Publish failed: ${publishError}`);
  }, [publishError, showToast]);

  function navigate(id: string) {
    setTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setTz(tz: string) {
    update(prev => ({ ...prev, tz }));
    showToast(`Times now shown for ${tz.split('/').pop()!.replace('_', ' ')}`);
  }

  async function handlePublish() {
    await publish();
    showToast('Changes are now LIVE for everyone! 🌍');
  }

  const publishedLabel = livePublishedAt
    ? new Date(livePublishedAt).toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <>
      <ConfettiCanvas />

      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        backdropFilter: 'blur(14px)',
        background: 'linear-gradient(180deg,rgba(7,11,22,.92),rgba(7,11,22,.72))',
        borderBottom: '1px solid var(--line)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', maxWidth: 1120, margin: '0 auto' }}>
          {/* Brand */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 11, cursor: 'pointer' }}
            onClick={() => navigate('home')}
          >
            <div style={{
              width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg,#ff2e93,#ff7a3c,#ffd23f)',
              boxShadow: '0 0 0 3px rgba(255,210,63,.18),0 8px 22px -6px rgba(255,46,147,.7)',
              display: 'grid', placeItems: 'center', fontSize: 21,
              animation: 'spin 14s linear infinite',
            }}>
              ⚽
            </div>
            <div>
              <b style={{ fontFamily: "'Anton',sans-serif", fontSize: 21, letterSpacing: '.6px', display: 'block', lineHeight: 1 }}>
                FAMILY WORLD CUP
              </b>
              <small style={{ color: 'var(--muted)', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' }}>
                2026 · USA · CANADA · MEXICO
              </small>
            </div>
          </div>

          {/* Right side */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select
              value={state.tz}
              onChange={e => setTz(e.target.value)}
              style={{
                background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--line)',
                borderRadius: 999, padding: '8px 12px', fontSize: 13, maxWidth: 170,
                fontFamily: 'inherit',
              }}
            >
              {TZS.map(([label, tz]) => (
                <option key={tz} value={tz}>{label}</option>
              ))}
            </select>

            <button
              onClick={handlePublish}
              disabled={publishing}
              title={publishedLabel ? `Last published: ${publishedLabel}` : 'Push your changes live to all family members'}
              style={{
                background: publishing ? 'var(--surface2)' : 'var(--green)',
                color: publishing ? 'var(--muted)' : '#042010',
                border: 'none', borderRadius: 999, padding: '8px 16px',
                fontWeight: 800, fontSize: 13, cursor: publishing ? 'not-allowed' : 'pointer',
                display: 'inline-flex', gap: 6, alignItems: 'center',
                transition: '.18s', fontFamily: 'inherit',
                boxShadow: publishing ? 'none' : '0 6px 18px -6px rgba(33,224,122,.6)',
                whiteSpace: 'nowrap',
              }}
            >
              {publishing ? '⏳ Publishing…' : '🌍 Publish Live'}
            </button>
          </div>
        </div>

        {/* Live status bar */}
        {(publishedLabel || live.status !== 'idle') && (
          <div style={{
            background: 'rgba(33,224,122,.08)', borderTop: '1px solid rgba(33,224,122,.15)',
            padding: '4px 16px', fontSize: 11, color: 'var(--green)', textAlign: 'center',
            letterSpacing: 1, display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap',
          }}>
            {live.status === 'live' && (
              <span style={{ color: live.liveCount ? 'var(--green)' : 'var(--muted)' }}>
                {live.liveCount > 0
                  ? `🔴 ${live.liveCount} game${live.liveCount > 1 ? 's' : ''} LIVE — auto-scoring on`
                  : '⚡ Live scoring connected'}
              </span>
            )}
            {live.status === 'error' && (
              <span style={{ color: 'var(--muted)' }}>⚡ Live scores unavailable — enter manually</span>
            )}
            {publishedLabel && (
              <span>● Family sync live — published {publishedLabel}, refreshes every 2 min</span>
            )}
          </div>
        )}
      </header>

      {/* Tab nav */}
      <nav style={{
        position: 'sticky', top: (publishedLabel || live.status !== 'idle') ? 88 : 62, zIndex: 40,
        background: 'rgba(7,11,22,.82)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--line)',
      }}>
        <div style={{
          display: 'flex', gap: 4, maxWidth: 1120, margin: '0 auto',
          padding: '8px 12px', overflowX: 'auto', scrollbarWidth: 'none',
        }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => navigate(t.id)}
              className={`tab ${tab === t.id ? 'active' : ''}`}
            >
              <span style={{ fontSize: 15 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main content — renders immediately from local state, cloud updates silently */}
      <main style={{ maxWidth: 1120, margin: '0 auto', padding: '26px 16px 110px', position: 'relative', zIndex: 1 }}>
        {tab === 'home'      && <HomeView      S={viewState} onNavigate={navigate} />}
        {tab === 'draw'      && <DrawView      S={state} onUpdate={update} onNavigate={navigate} onToast={showToast} />}
        {tab === 'family'    && <FamilyView    S={viewState} onNavigate={navigate} />}
        {tab === 'schedule'  && <ScheduleView  S={viewState} />}
        {tab === 'standings' && <StandingsView S={viewState} />}
        {tab === 'results'   && <ResultsView   S={state} live={live.scores} onUpdate={update} />}
        {tab === 'knockout'  && <KnockoutView  S={viewState} onUpdate={update} onToast={showToast} onNavigate={navigate} />}
      </main>

      {/* News ticker */}
      <NewsTicker items={newsItems} />

      {/* Toast */}
      <div style={{
        position: 'fixed', left: '50%', bottom: newsItems.length ? 58 : 26,
        transform: `translateX(-50%) translateY(${toastVisible ? 0 : 30}px)`,
        zIndex: 300,
        background: 'var(--gold)', color: '#0a0e1a', fontWeight: 800,
        padding: '13px 22px', borderRadius: 999,
        boxShadow: '0 16px 40px -12px var(--gold)',
        opacity: toastVisible ? 1 : 0, transition: '.35s',
        pointerEvents: 'none', whiteSpace: 'nowrap',
      }}>
        {toast}
      </div>
    </>
  );
}
