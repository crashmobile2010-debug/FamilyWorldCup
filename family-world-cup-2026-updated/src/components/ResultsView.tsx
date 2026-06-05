import { useState } from 'react';
import type { GameState, MatchResult } from '../types';
import { MATCHES, GROUPS, T } from '../data';
import { fmtDayKey } from '../scoring';
import { TeamFlag } from './TeamBadge';

interface Props {
  S: GameState;
  live?: Record<string, MatchResult>;
  onUpdate: (fn: (prev: GameState) => GameState) => void;
}

export function ResultsView({ S, live = {}, onUpdate }: Props) {
  const [filter, setFilter] = useState('all');

  let list = MATCHES.slice();
  if (filter !== 'all') list = list.filter(m => m.group === filter);

  const days: Record<string, typeof MATCHES> = {};
  list.forEach(m => {
    const k = fmtDayKey(m.dt, S.tz);
    (days[k] = days[k] ?? []).push(m);
  });

  function setScore(id: string, side: 'h' | 'a', val: string) {
    const v = val === '' ? null : Math.max(0, parseInt(val) || 0);
    onUpdate(prev => ({
      ...prev,
      results: {
        ...prev.results,
        [id]: { ...(prev.results[id] ?? { h: null, a: null }), [side]: v },
      },
    }));
  }

  return (
    <div>
      <p className="eyebrow">Commissioner</p>
      <h2 style={{ fontSize: 30, margin: '0 0 4px' }}>Enter results</h2>
      <p style={{ color: 'var(--muted)', margin: '0 0 16px' }}>
        Scores update the tables and points instantly. During the tournament, live games
        fill in <b style={{ color: 'var(--green)' }}>automatically</b> — only type here to fix or
        pre-fill a score. Manual entries always win. Hit{' '}
        <b style={{ color: 'var(--gold)' }}>Publish Live</b> to share the draw &amp; any manual fixes with the family.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button className={`fbtn ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>All groups</button>
        {GROUPS.map(g => (
          <button key={g} className={`fbtn ${filter === g ? 'on' : ''}`} onClick={() => setFilter(g)}>{g}</button>
        ))}
      </div>

      {Object.entries(days).map(([day, ms]) => (
        <div key={day} style={{ marginBottom: 22 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 10px',
            fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 800,
          }}>
            {day}
            <span style={{ flex: 1, height: 1, background: 'var(--line)', display: 'block' }} />
          </div>
          {ms.map(m => {
            const r = S.results[m.id] ?? { h: null, a: null };
            const lv = live[m.id];
            const manualSet = r.h != null && r.a != null;
            return (
              <div key={m.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 92px 1fr', gap: 10, alignItems: 'center',
                background: 'var(--surface)', border: '1px solid var(--line)',
                borderRadius: 14, padding: 12, marginBottom: 8, position: 'relative',
              }}>
                {lv && (lv.h != null) && (
                  <div style={{
                    position: 'absolute', top: -9, left: '50%', transform: 'translateX(-50%)',
                    fontSize: 10, fontWeight: 800, letterSpacing: .5, padding: '1px 8px',
                    borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--line)',
                    color: lv.live ? 'var(--green)' : 'var(--muted)', whiteSpace: 'nowrap', zIndex: 1,
                  }}>
                    {lv.live ? `🔴 LIVE ${lv.h}–${lv.a}${lv.minute ? ` · ${lv.minute}'` : ''}`
                             : `⚡ auto ${lv.h}–${lv.a}${manualSet ? ' (overridden)' : ''}`}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, textAlign: 'right' }}>
                  <span style={{ fontWeight: 700 }}>{T[m.home].flag} {T[m.home].name}</span>
                  <TeamFlag code={m.home} size={24} />
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
                  <input
                    type="number" min="0" inputMode="numeric"
                    value={r.h ?? ''}
                    onChange={e => setScore(m.id, 'h', e.target.value)}
                    style={{
                      width: 40, textAlign: 'center', background: 'var(--bg)',
                      border: '1px solid var(--line)', color: 'var(--text)',
                      borderRadius: 10, padding: '8px 0',
                      fontFamily: "'Anton',sans-serif", fontSize: 20,
                    }}
                  />
                  <span style={{ color: 'var(--muted)' }}>–</span>
                  <input
                    type="number" min="0" inputMode="numeric"
                    value={r.a ?? ''}
                    onChange={e => setScore(m.id, 'a', e.target.value)}
                    style={{
                      width: 40, textAlign: 'center', background: 'var(--bg)',
                      border: '1px solid var(--line)', color: 'var(--text)',
                      borderRadius: 10, padding: '8px 0',
                      fontFamily: "'Anton',sans-serif", fontSize: 20,
                    }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <TeamFlag code={m.away} size={24} />
                  <span style={{ fontWeight: 700 }}>{T[m.away].flag} {T[m.away].name}</span>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
