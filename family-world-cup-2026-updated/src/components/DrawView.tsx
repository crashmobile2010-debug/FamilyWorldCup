import { useState, useRef } from 'react';
import type { GameState, Member } from '../types';
import { T, PAL, DRAW_ROUNDS } from '../data';
import type { DrawRoundNum } from '../data';
import { shade, shuffle } from '../scoring';
import { confettiRef } from './ConfettiCanvas';

interface Props {
  S: GameState;
  onUpdate: (fn: (prev: GameState) => GameState) => void;
  onNavigate: (tab: string) => void;
  onToast: (msg: string) => void;
}

interface SlotState {
  phase: 'idle' | 'announcing' | 'spinning' | 'result' | 'done';
  displayCode: string | null;
  playerName: string | null;
  playerColor: string | null;
  progressText: string;
  roundLabel: string;
}

const IDLE_SLOT: SlotState = {
  phase: 'idle', displayCode: null, playerName: null,
  playerColor: null, progressText: '', roundLabel: '',
};

function delay(ms: number): Promise<void> {
  return new Promise(res => setTimeout(res, ms));
}

export function DrawView({ S, onUpdate, onNavigate, onToast }: Props) {
  const [newName, setNewName] = useState('');
  const [activeRound, setActiveRound] = useState<DrawRoundNum | null>(null);
  const [slot, setSlot] = useState<SlotState>(IDLE_SLOT);
  const cancelRef = useRef(false);

  function addMember() {
    const name = newName.trim();
    if (!name) return;
    if (S.members.length >= 16) { onToast('16 players max'); return; }
    onUpdate(prev => ({
      ...prev,
      members: [...prev.members, { name, color: PAL[prev.members.length % PAL.length], teams: [] }],
    }));
    setNewName('');
  }

  function delMember(i: number) {
    if (S.drawRound > 0) { onToast("Can't remove players after the draw has started"); return; }
    onUpdate(prev => {
      const members = prev.members
        .filter((_, k) => k !== i)
        .map((m, k) => ({ ...m, color: PAL[k % PAL.length] }));
      return { ...prev, members };
    });
  }

  async function runRound(roundNum: DrawRoundNum) {
    if (S.members.length < 2) { onToast('Add at least 2 players first'); return; }

    const roundDef = DRAW_ROUNDS[roundNum - 1];
    const pool = shuffle([...roundDef.teams]);

    // Pre-determine assignments for every player (as many as pool allows)
    const assignments: { member: Member; team: string }[] = [];
    S.members.forEach((m, i) => {
      if (i < pool.length) {
        assignments.push({ member: m, team: pool[i] });
      }
    });

    // Save assignments immediately so data is safe even if animation is skipped
    onUpdate(prev => ({
      ...prev,
      drawRound: roundNum,
      drawn: roundNum === 3,
      members: prev.members.map(m => {
        const hit = assignments.find(a => a.member.name === m.name);
        return hit ? { ...m, teams: [...m.teams, hit.team] } : m;
      }),
    }));

    setActiveRound(roundNum);
    cancelRef.current = false;

    // Animate each assignment
    for (let ai = 0; ai < assignments.length; ai++) {
      if (cancelRef.current) break;
      const { member, team } = assignments[ai];
      const progress = `${roundDef.label} — ${ai + 1} of ${assignments.length}`;

      // Phase 1: Announce player (0.55s)
      setSlot({
        phase: 'announcing', displayCode: null,
        playerName: member.name, playerColor: member.color,
        progressText: progress, roundLabel: roundDef.label,
      });
      await delay(550);
      if (cancelRef.current) break;

      // Phase 2: Fast spin (1.3s, 50ms per frame)
      for (let f = 0; f < 26; f++) {
        if (cancelRef.current) break;
        const rc = roundDef.teams[Math.floor(Math.random() * roundDef.teams.length)];
        setSlot(prev => ({ ...prev, phase: 'spinning', displayCode: rc }));
        await delay(50);
      }
      if (cancelRef.current) break;

      // Phase 3: Decelerate (50ms → 280ms over 10 frames)
      for (let f = 0; f < 10; f++) {
        if (cancelRef.current) break;
        const rc = roundDef.teams[Math.floor(Math.random() * roundDef.teams.length)];
        setSlot(prev => ({ ...prev, phase: 'spinning', displayCode: rc }));
        await delay(50 + f * 23);
      }
      if (cancelRef.current) break;

      // Phase 4: Land on result (1.9s)
      setSlot({
        phase: 'result', displayCode: team,
        playerName: member.name, playerColor: member.color,
        progressText: progress, roundLabel: roundDef.label,
      });
      confettiRef.burst();
      await delay(1900);
    }

    if (cancelRef.current) {
      setSlot(IDLE_SLOT);
      setActiveRound(null);
      return;
    }

    // Round complete
    setSlot({
      phase: 'done', displayCode: null, playerName: null, playerColor: null,
      progressText: `${assignments.length} teams dealt`,
      roundLabel: roundDef.label,
    });
    if (roundNum === 3) {
      confettiRef.bigConfetti();
      onToast('All three draws complete! Check the Family tab 🎉');
    } else {
      confettiRef.bigConfetti();
      onToast(`Draw ${roundNum} complete! Ready for Draw ${roundNum + 1}`);
    }
    await delay(2200);
    setSlot(IDLE_SLOT);
    setActiveRound(null);
  }

  const isAnimating = activeRound !== null;

  return (
    <div>
      {/* Step 1 — Add players */}
      <div className="card">
        <p className="eyebrow">Step 1</p>
        <h2 style={{ fontSize: 28, margin: '0 0 4px' }}>Add the family</h2>
        <p style={{ color: 'var(--muted)', margin: '0 0 14px' }}>
          Add everyone playing. The pools have 9 teams each — perfect for up to 9 players. Each person gets exactly one team per draw.
        </p>
        <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <input
            className="txt"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Name e.g. Mum, Dad, Grandad…"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addMember()}
            disabled={isAnimating || S.drawRound > 0}
          />
          <button
            className="btn"
            onClick={addMember}
            disabled={isAnimating || S.drawRound > 0}
          >
            + Add
          </button>
        </div>
        {S.drawRound > 0 && (
          <p style={{ color: 'var(--gold)', fontSize: 12, margin: '0 0 10px', fontWeight: 700 }}>
            🔒 Players locked in — draw has started
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {S.members.length === 0
            ? <span style={{ color: 'var(--muted)', fontSize: 12 }}>No one added yet.</span>
            : S.members.map((m, i) => (
              <span key={i} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                borderRadius: 999, padding: '5px 6px',
                background: 'var(--surface2)', border: '1px solid var(--line)',
                fontWeight: 700, fontSize: 13,
              }}>
                <span style={{
                  width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                  background: `linear-gradient(135deg,${m.color},${shade(m.color)})`,
                  display: 'inline-block',
                }} />
                {m.name}
                {S.drawRound === 0 && (
                  <button
                    onClick={() => delMember(i)}
                    disabled={isAnimating}
                    style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 16, marginLeft: 2, lineHeight: 1 }}
                  >×</button>
                )}
              </span>
            ))
          }
        </div>
      </div>

      {/* Step 2 — The Three Draws */}
      <div style={{ marginTop: 18 }}>
        <p className="eyebrow" style={{ marginBottom: 4 }}>Step 2</p>
        <h2 style={{ fontSize: 28, margin: '0 0 4px' }}>Run the draw</h2>
        <p style={{ color: 'var(--muted)', margin: '0 0 18px' }}>
          Complete all three draws in order. Teams are permanently assigned after each round.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {DRAW_ROUNDS.map(round => {
            const done = S.drawRound >= round.num;
            const available = S.drawRound === round.num - 1 && !isAnimating;
            const isThis = activeRound === round.num;
            const locked = S.drawRound < round.num - 1;

            return (
              <RoundCard
                key={round.num}
                round={round}
                S={S}
                done={done}
                available={available}
                isThis={isThis}
                locked={locked}
                slot={slot}
                onRun={() => runRound(round.num)}
                onSkip={() => { cancelRef.current = true; }}
                onNavigate={onNavigate}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface RoundCardProps {
  round: typeof DRAW_ROUNDS[number];
  S: GameState;
  done: boolean;
  available: boolean;
  isThis: boolean;
  locked: boolean;
  slot: SlotState;
  onRun: () => void;
  onSkip: () => void;
  onNavigate: (tab: string) => void;
}

function RoundCard({
  round, S, done, available, isThis, locked,
  slot, onRun, onSkip, onNavigate,
}: RoundCardProps) {
  const assignedTeams = S.members.flatMap(m => {
    const teamIdx = round.num - 1;
    return m.teams[teamIdx] ? [{ member: m, team: m.teams[teamIdx] }] : [];
  });

  return (
    <div style={{
      borderRadius: 20, border: `1px solid ${done ? round.border : isThis ? round.border : 'var(--line)'}`,
      background: done ? round.bg : isThis ? round.bg : 'linear-gradient(165deg,var(--surface),var(--bg2))',
      padding: 20,
      boxShadow: done || isThis ? `0 0 0 1px ${round.border} inset` : 'var(--shadow)',
      opacity: locked ? 0.55 : 1,
      transition: 'all .3s',
    }}>
      {/* Round header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
            <span style={{
              fontFamily: "'Anton',sans-serif", fontSize: 13, letterSpacing: 2,
              color: round.color, textTransform: 'uppercase',
            }}>
              Draw {round.num}
            </span>
            {done && <span style={{ fontSize: 12, color: round.color, fontWeight: 800 }}>✓ COMPLETE</span>}
            {locked && <span style={{ fontSize: 12, color: 'var(--muted)' }}>🔒 Locked</span>}
          </div>
          <h3 style={{
            fontFamily: "'Anton',sans-serif", fontSize: 26, margin: 0,
            color: locked ? 'var(--muted)' : 'var(--text)', textTransform: 'uppercase',
          }}>
            {round.label}
          </h3>
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: '4px 0 0' }}>{round.subLabel}</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', maxWidth: 340 }}>
          {round.teams.map(c => (
            <span key={c} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              fontSize: 11, fontWeight: 700, padding: '3px 8px 3px 4px',
              borderRadius: 999, background: 'var(--surface2)', border: '1px solid var(--line)',
              color: locked ? 'var(--muted2)' : 'var(--text)',
            }}>
              <span style={{
                width: 14, height: 14, borderRadius: '50%', flexShrink: 0,
                background: `linear-gradient(135deg,${T[c].c1},${T[c].c2})`,
                display: 'inline-block',
              }} />
              {T[c].flag} {T[c].name}
            </span>
          ))}
        </div>
      </div>

      {/* Slot machine — only when this round is active */}
      {isThis && (
        <div style={{ marginTop: 16 }}>
          <SlotMachine slot={slot} roundColor={round.color} />
        </div>
      )}

      {/* Results after completion */}
      {done && assignedTeams.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))',
            gap: 8,
          }}>
            {assignedTeams.map(({ member, team }) => {
              const t = T[team];
              return (
                <div key={member.name} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: 'var(--bg)', borderRadius: 12, padding: '9px 12px',
                  border: '1px solid var(--line)',
                }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg,${member.color},${shade(member.color)})`,
                    display: 'grid', placeItems: 'center',
                    fontFamily: "'Anton',sans-serif", fontSize: 9, color: '#0a0e1a',
                  }}>
                    {member.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', minWidth: 60, flexShrink: 0 }}>
                    {member.name}
                  </span>
                  <span style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg,${t.c1},${t.c2})`,
                    display: 'inline-block',
                  }} />
                  <span style={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.flag} {t.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {available && !isThis && (
          <button className="btn pink" onClick={onRun}>
            🎰 Run Draw {round.num} — {round.label}
          </button>
        )}
        {isThis && (
          <button
            className="btn ghost"
            onClick={onSkip}
            style={{ borderColor: 'var(--muted)', color: 'var(--muted)' }}
          >
            Skip animation
          </button>
        )}
        {done && round.num === 3 && (
          <button className="btn ghost" onClick={() => onNavigate('family')}>
            View all teams →
          </button>
        )}
      </div>
    </div>
  );
}

function SlotMachine({ slot, roundColor }: { slot: SlotState; roundColor: string }) {
  const isLanded = slot.phase === 'result';
  const t = slot.displayCode ? T[slot.displayCode] : null;

  return (
    <div style={{
      borderRadius: 16, border: `2px solid ${isLanded ? roundColor : 'var(--line)'}`,
      background: 'var(--bg)', overflow: 'hidden', transition: 'border-color .15s',
      boxShadow: isLanded ? `0 0 0 1px ${roundColor}40, 0 16px 40px -16px ${roundColor}60` : 'none',
      minHeight: 130,
    }}>
      {slot.phase === 'done' && (
        <div style={{ display: 'grid', placeItems: 'center', height: 130, gap: 6 }}>
          <div style={{
            fontFamily: "'Anton',sans-serif", fontSize: 28,
            background: 'linear-gradient(135deg,#ff2e93,#ff7a3c,#ffd23f)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
          }}>
            DRAW COMPLETE!
          </div>
        </div>
      )}

      {(slot.phase === 'announcing' || slot.phase === 'spinning' || slot.phase === 'result') && (
        <div style={{ display: 'flex', flexDirection: 'column', height: 130 }}>
          {/* Header bar */}
          <div style={{
            padding: '7px 14px',
            background: `linear-gradient(90deg,${roundColor}22,transparent)`,
            borderBottom: `1px solid ${roundColor}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: roundColor, fontWeight: 800 }}>
              {slot.progressText}
            </span>
          </div>

          {/* Slot body */}
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            justifyContent: 'center', alignItems: 'center', gap: 6, padding: '8px 16px',
          }}>
            {/* Player name */}
            {slot.playerName && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                  background: slot.playerColor
                    ? `linear-gradient(135deg,${slot.playerColor},${shade(slot.playerColor)})`
                    : 'var(--muted2)',
                  display: 'inline-block',
                }} />
                <span style={{ fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 800 }}>
                  {slot.playerName} gets…
                </span>
              </div>
            )}

            {/* Spinning team or question mark */}
            {slot.phase === 'announcing' && (
              <div style={{ fontSize: 34, animation: 'pulse 0.35s ease infinite' }}>❓</div>
            )}

            {(slot.phase === 'spinning' || slot.phase === 'result') && t && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                transform: isLanded ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform .2s cubic-bezier(.2,.8,.2,1.3)',
              }}>
                <span style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: `linear-gradient(135deg,${t.c1},${t.c2})`,
                  boxShadow: isLanded
                    ? `0 0 0 3px ${roundColor}60, 0 6px 20px -4px ${t.c1}`
                    : 'none',
                  display: 'inline-block', transition: 'box-shadow .15s',
                }} />
                <div>
                  <div style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: isLanded ? 28 : 24,
                    lineHeight: 1, letterSpacing: .5,
                    color: isLanded ? roundColor : 'var(--text)',
                    transition: 'color .15s, font-size .15s',
                  }}>
                    {t.flag} {t.name}
                  </div>
                  {isLanded && (
                    <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 1, marginTop: 2 }}>
                      Group {t.group} · {slot.roundLabel}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {slot.phase === 'idle' && (
        <div style={{ display: 'grid', placeItems: 'center', height: 130, color: 'var(--muted)', fontSize: 18 }}>
          🎲 Ready…
        </div>
      )}
    </div>
  );
}
