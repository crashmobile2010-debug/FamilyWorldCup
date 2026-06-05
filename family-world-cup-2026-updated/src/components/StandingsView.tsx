import type { GameState } from '../types';
import { GROUPS, T } from '../data';
import { computeGroup, allGroupsPlayed, thirdPlaceQualifiers } from '../scoring';
import { TeamFlag } from './TeamBadge';

interface Props { S: GameState; }

export function StandingsView({ S }: Props) {
  const done = allGroupsPlayed(S.results);
  const q3 = done ? thirdPlaceQualifiers(S.results) : [];

  return (
    <div>
      <p className="eyebrow">Group Tables</p>
      <h2 style={{ fontSize: 30, margin: '0 0 10px' }}>Standings</h2>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
        <span><span style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--green)', display: 'inline-block', verticalAlign: -1, marginRight: 5 }} />Top 2 — through to Round of 32</span>
        <span><span style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--blue)', display: 'inline-block', verticalAlign: -1, marginRight: 5 }} />3rd — through if among best 8</span>
      </div>
      {GROUPS.map(g => {
        const rows = computeGroup(g, S.results);
        return (
          <div key={g} style={{ border: '1px solid var(--line)', borderRadius: 14, overflow: 'hidden', marginBottom: 14 }}>
            <div style={{ background: 'var(--surface2)', padding: '10px 14px', fontFamily: "'Anton',sans-serif", fontSize: 18, display: 'flex', gap: 8, alignItems: 'center' }}>
              Group {g}
            </div>
            <div className="trow h">
              <span />
              <span>Team</span>
              <span>P</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>Pts</span>
            </div>
            {rows.map((r, i) => {
              const cls = i < 2 ? 'q1' : (i === 2 && q3.includes(r.c) ? 'q2' : '');
              return (
                <div key={r.c} className={`trow ${cls}`}>
                  <span className="pos">{i + 1}</span>
                  <span className="tn">
                    <TeamFlag code={r.c} size={20} />
                    <span className="nm">{T[r.c].flag} {T[r.c].name}</span>
                  </span>
                  <span className="pos">{r.P}</span>
                  <span className="pos">{r.W}</span>
                  <span className="pos">{r.D}</span>
                  <span className="pos">{r.L}</span>
                  <span className="pos">{r.GD > 0 ? '+' : ''}{r.GD}</span>
                  <span className="pts">{r.Pts}</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
