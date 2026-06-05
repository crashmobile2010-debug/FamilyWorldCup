import type { GameState, KoStage } from '../types';
import { GROUPS, KO_ROUNDS, T } from '../data';
import { computeGroup, allGroupsPlayed, thirdPlaceQualifiers, ownerOf, fmtRange } from '../scoring';
import { TeamFlag } from './TeamBadge';
import { confettiRef } from './ConfettiCanvas';

interface Props {
  S: GameState;
  onUpdate: (fn: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onNavigate: (tab: string) => void;
}

const KO_OPTIONS: { value: KoStage; label: string }[] = [
  { value: 'R32',   label: 'Reached Round of 32' },
  { value: 'R16',   label: 'Reached Round of 16' },
  { value: 'QF',    label: 'Reached Quarter-Final' },
  { value: 'SF',    label: 'Reached Semi-Final' },
  { value: 'F',     label: 'Reached Final' },
  { value: 'champ', label: '🏆 CHAMPIONS!' },
  { value: 'out',   label: 'Knocked out' },
];

export function KnockoutView({ S, onUpdate, onToast, onNavigate }: Props) {
  const done = allGroupsPlayed(S.results);

  const qualified: string[] = [];
  if (done) {
    GROUPS.forEach(g => {
      const t = computeGroup(g, S.results);
      qualified.push(t[0].c, t[1].c);
    });
    qualified.push(...thirdPlaceQualifiers(S.results));
  }

  const alive = qualified.filter(c => S.ko[c] !== 'out');

  function setKo(c: string, v: KoStage) {
    onUpdate(prev => ({ ...prev, ko: { ...prev.ko, [c]: v } }));
    if (v === 'champ') {
      confettiRef.bigConfetti();
      onToast(`${T[c].name} are CHAMPIONS! 🏆`);
    }
  }

  return (
    <div>
      <p className="eyebrow">Knockout Stage</p>
      <h2 style={{ fontSize: 30, margin: '0 0 4px' }}>The road to glory</h2>
      <p style={{ color: 'var(--muted)', margin: '0 0 16px' }}>
        {done
          ? 'Group stage complete! As knockout games finish, set how far each qualified team got — points flow to the family automatically.'
          : 'Finish entering the group results and the 32 qualified teams will appear here, ready to track through the bracket.'}
      </p>

      {/* Round info */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          {KO_ROUNDS.map(k => (
            <div key={k.key} style={{ flex: 1, minWidth: 120 }}>
              <div style={{ fontFamily: "'Anton',sans-serif", fontSize: 15, color: 'var(--gold)', textTransform: 'uppercase' }}>{k.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{fmtRange(k.from, k.to)}</div>
              <div style={{ fontSize: 12, marginTop: 3, color: 'var(--green)' }}>+3 pts to the owner per win</div>
            </div>
          ))}
        </div>
      </div>

      {!done ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
          <div style={{ fontSize: 46 }}>⏳</div>
          <p>Bracket unlocks once all 72 group games are in.</p>
          <button className="btn ghost" onClick={() => onNavigate('results')}>Enter results →</button>
        </div>
      ) : (
        <>
          <h3 style={{ fontSize: 18, margin: '0 0 10px' }}>Qualified teams ({alive.length} still alive)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 10 }}>
            {qualified.map(c => {
              const o = ownerOf(c, S.members);
              const st = (S.ko[c] as KoStage) ?? 'R32';
              const dead = st === 'out';
              return (
                <div key={c} style={{
                  background: 'var(--surface)', border: '1px solid var(--line)',
                  borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
                  opacity: dead ? 0.5 : 1,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <TeamFlag code={c} size={24} />
                    <b>{T[c].flag} {T[c].name}</b>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {o ? `Drawn by ${o.name}` : 'Unclaimed'} · Grp {T[c].group}
                  </div>
                  <select
                    value={st}
                    onChange={e => setKo(c, e.target.value as KoStage)}
                    style={{
                      background: 'var(--bg)', color: 'var(--text)',
                      border: '1px solid var(--line)', borderRadius: 10,
                      padding: 7, fontFamily: 'inherit', fontSize: 12,
                    }}
                  >
                    {KO_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
