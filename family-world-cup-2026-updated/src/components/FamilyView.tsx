import type { GameState } from '../types';
import { leaderboard, stageOf, teamPts, teamProgress, shade, initials } from '../scoring';
import { T, KOLABEL, teamTier } from '../data';
import { TeamFlag } from './TeamBadge';

interface Props {
  S: GameState;
  onNavigate: (tab: string) => void;
}

function stageColor(st: string) {
  const map: Record<string, { bg: string; fg: string }> = {
    group: { bg: 'rgba(142,160,201,.18)', fg: '#bcd' },
    out:   { bg: 'rgba(255,77,94,.16)',   fg: '#ff9aa5' },
    R32:   { bg: 'rgba(63,140,255,.18)',  fg: '#9cc0ff' },
    R16:   { bg: 'rgba(168,107,255,.2)',  fg: '#cdb0ff' },
    QF:    { bg: 'rgba(31,224,207,.18)',  fg: '#8ff0e7' },
    SF:    { bg: 'rgba(33,224,122,.2)',   fg: '#9af0c0' },
    F:     { bg: 'rgba(255,122,60,.22)', fg: '#ffc09a' },
    champ: { bg: 'var(--gold)',           fg: '#0a0e1a' },
  };
  return map[st] ?? { bg: 'var(--surface2)', fg: '#bcd' };
}

const TIER_STYLE: Record<string, { label: string; bg: string; fg: string }> = {
  favourite: { label: 'Favourite',   bg: 'rgba(255,210,63,.18)',  fg: '#ffd23f' },
  darkHorse: { label: 'Dark Horse',  bg: 'rgba(31,224,207,.14)',  fg: '#1fe0cf' },
  wildcard:  { label: 'Wildcard',    bg: 'rgba(63,140,255,.14)',  fg: '#6aabff' },
};

export function FamilyView({ S, onNavigate }: Props) {
  const lb = leaderboard(S);

  if (!S.members.length) {
    return (
      <div className="card">
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
          <div style={{ fontSize: 46, marginBottom: 8 }}>🎰</div>
          <p>No teams drawn yet!</p>
          <button className="btn" onClick={() => onNavigate('draw')}>Go to The Draw</button>
        </div>
      </div>
    );
  }

  // Summary of draw progress
  const drawDone = S.drawRound === 3;
  const drawInProgress = S.drawRound > 0 && S.drawRound < 3;

  return (
    <div>
      <p className="eyebrow">The Squad</p>
      <h2 style={{ fontSize: 30, margin: '0 0 4px' }}>Family standings</h2>
      <p style={{ color: 'var(--muted)', margin: '0 0 6px' }}>
        Points: <b style={{ color: 'var(--text)' }}>3 for a win · 2 for a draw · 1 for a loss</b> in every
        group game, plus <b style={{ color: 'var(--text)' }}>+3</b> for each knockout round a team wins.
        Add up your three teams — most points wins the family crown.
      </p>

      {/* Draw status banner */}
      {drawInProgress && (
        <div style={{
          background: 'rgba(255,210,63,.1)', border: '1px solid rgba(255,210,63,.3)',
          borderRadius: 12, padding: '10px 14px', marginBottom: 16,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 18 }}>🎰</span>
          <div>
            <b style={{ color: 'var(--gold)' }}>Draw {S.drawRound} of 3 complete</b>
            <span style={{ color: 'var(--muted)', fontSize: 13, marginLeft: 8 }}>
              — continue in the <button onClick={() => onNavigate('draw')} style={{ background: 'none', border: 'none', color: 'var(--gold)', fontWeight: 700, cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: 13 }}>The Draw tab</button>
            </span>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 16, marginTop: 12 }}>
        {lb.map((m, i) => <MemberCard key={m.name} m={m} i={i} S={S} drawDone={drawDone} />)}
      </div>
    </div>
  );
}

function MemberCard({ m, i, S, drawDone }: { m: any; i: number; S: GameState; drawDone: boolean }) {
  const teams = m.teams.map((c: string) => ({ c, st: stageOf(c, S), p: teamPts(c, S), tier: teamTier(c) }))
    .sort((a: any, b: any) => b.p - a.p);

  return (
    <div className="mcard" style={{ position: 'relative' }}>
      {/* Header */}
      <div className="head" style={{ background: `linear-gradient(120deg,${m.color},${shade(m.color)})` }}>
        <div style={{
          width: 46, height: 46, borderRadius: 14, flexShrink: 0,
          display: 'grid', placeItems: 'center',
          fontFamily: "'Anton',sans-serif", fontSize: 20, color: '#fff',
          background: 'rgba(0,0,0,.25)',
        }}>
          {initials(m.name)}
        </div>
        <h3>{m.name}</h3>
        <div className="pos">#{i + 1}</div>
      </div>

      {/* Team rows */}
      <div className="body">
        {teams.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>
            Awaiting draw…
          </div>
        ) : (
          teams.map(({ c, st, p, tier }: { c: string; st: string; p: number; tier: string }) => {
            const col = stageColor(st);
            const tc = TIER_STYLE[tier];
            const prog = Math.round(teamProgress(c, S) * 100);
            return (
              <div key={c}>
                <div className="tline">
                  <TeamFlag code={c} size={26} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{T[c].flag} {T[c].name}</span>
                      <span style={{ fontSize: 9, color: 'var(--muted)' }}>Grp {T[c].group}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }}>
                      {/* Permanent tier badge */}
                      <span style={{
                        fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 999,
                        background: tc.bg, color: tc.fg, letterSpacing: .5,
                      }}>
                        {tc.label}
                      </span>
                      {/* Current stage badge */}
                      <span className="st" style={{ background: col.bg, color: col.fg, fontSize: 10 }}>
                        {KOLABEL[st] ?? st}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span style={{ fontFamily: "'Anton',sans-serif", fontSize: 18, color: m.color }}>{p}</span>
                    <span style={{ fontSize: 10, color: 'var(--muted)', display: 'block' }}>pts</span>
                  </div>
                </div>
                <div className="prog" style={{ marginTop: 5 }}>
                  <i style={{
                    width: `${prog}%`,
                    background: st === 'out' ? 'var(--muted2)' : 'linear-gradient(135deg,#21e07a,#1fe0cf)',
                  }} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="foot">
        <div>
          <span style={{ color: 'var(--muted)', fontSize: 11 }}>TOTAL POINTS</span>
          {drawDone && teams.length === 3 && (
            <div style={{ display: 'flex', gap: 4, marginTop: 3 }}>
              {teams.map(({ c, tier }: { c: string; tier: string }) => {
                const tc = TIER_STYLE[tier];
                return (
                  <span key={c} style={{
                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg,${T[c].c1},${T[c].c2})`,
                    boxShadow: `0 0 0 2px ${tc.fg}60`,
                    display: 'inline-block',
                  }} title={`${T[c].name} (${tc.label})`} />
                );
              })}
            </div>
          )}
        </div>
        <b style={{ fontFamily: "'Anton',sans-serif", fontSize: 24, color: m.color }}>{m.pts} pts</b>
      </div>
    </div>
  );
}
