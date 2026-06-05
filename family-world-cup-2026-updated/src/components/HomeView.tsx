import { useEffect, useState } from 'react';
import { leaderboard, ownerOf, stageOf, fmtTime, shade, initials } from '../scoring';
import { T, MATCHES } from '../data';
import { TeamFlag } from './TeamBadge';
import type { GameState } from '../types';

interface Props {
  S: GameState;
  onNavigate: (tab: string) => void;
}

function Countdown() {
  const [display, setDisplay] = useState('');
  useEffect(() => {
    const kick = new Date('2026-06-11T15:00:00-04:00').getTime();
    function tick() {
      const diff = kick - Date.now();
      if (diff <= 0) {
        setDisplay('live');
        return;
      }
      const d = Math.floor(diff / 864e5);
      const h = Math.floor(diff % 864e5 / 36e5);
      const m = Math.floor(diff % 36e5 / 6e4);
      const s = Math.floor(diff % 6e4 / 1e3);
      setDisplay(`${d}:${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (display === 'live') return (
    <div className="cd-item">
      <b style={{ fontSize: 18 }}>⚽ The tournament is LIVE!</b>
    </div>
  );

  const [d, h, m, s] = display.split(':');
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
      {[['Days', d], ['Hours', h], ['Mins', m], ['Secs', s]].map(([label, val]) => (
        <div key={label} style={{
          background: 'rgba(0,0,0,.35)', border: '1px solid var(--line)',
          borderRadius: 14, padding: '10px 14px', minWidth: 74, textAlign: 'center',
        }}>
          <b style={{ fontFamily: "'Anton',sans-serif", fontSize: 30, display: 'block', lineHeight: 1, color: 'var(--gold)' }}>{val}</b>
          <span style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)' }}>{label}</span>
        </div>
      ))}
      <div style={{
        background: 'rgba(0,0,0,.35)', border: '1px solid var(--line)',
        borderRadius: 14, padding: '10px 14px', display: 'flex', alignItems: 'center',
      }}>
        <span style={{ fontSize: 11, color: 'var(--muted)' }}>until kick-off<br />Mexico v South Africa</span>
      </div>
    </div>
  );
}

export function HomeView({ S, onNavigate }: Props) {
  const lb = leaderboard(S);
  const totalGoals = Object.values(S.results).reduce((s, r) => s + ((r && r.h != null) ? r.h + r.a! : 0), 0);
  const played = MATCHES.filter(m => { const r = S.results[m.id]; return r && r.h != null; }).length;
  const next = MATCHES.filter(m => { const r = S.results[m.id]; return !(r && r.h != null); }).slice(0, 5);
  const champ = Object.keys(S.ko).find(c => S.ko[c] === 'champ');

  // Family showdowns — fixtures where two DIFFERENT relatives own the two teams
  const showdowns = MATCHES
    .map(m => {
      const oH = ownerOf(m.home, S.members);
      const oA = ownerOf(m.away, S.members);
      if (oH && oA && oH.name !== oA.name) return { m, oH, oA };
      return null;
    })
    .filter((x): x is { m: typeof MATCHES[number]; oH: NonNullable<ReturnType<typeof ownerOf>>; oA: NonNullable<ReturnType<typeof ownerOf>> } => x !== null);
  const nextShowdown = showdowns.find(s => { const r = S.results[s.m.id]; return !(r && r.h != null); }) || null;

  return (
    <div>
      {/* Hero */}
      <div style={{
        position: 'relative', borderRadius: 26, overflow: 'hidden',
        border: '1px solid var(--line)', padding: '30px 26px',
        background: 'linear-gradient(135deg,#16204a,#0c1430)',
        boxShadow: 'var(--shadow)',
      }}>
        <div style={{
          position: 'absolute', inset: 0, opacity: .5,
          background: 'radial-gradient(600px 300px at 110% -20%,rgba(255,46,147,.5),transparent 60%),radial-gradient(500px 300px at -10% 120%,rgba(31,224,207,.4),transparent 60%)',
        }} />
        <div style={{
          position: 'absolute', inset: 0, opacity: .06,
          background: 'repeating-linear-gradient(115deg,#fff 0 2px,transparent 2px 26px)',
        }} />
        <h1 style={{ position: 'relative', fontFamily: "'Anton',sans-serif", fontSize: 'clamp(34px,7vw,68px)', margin: 0, lineHeight: .96, textTransform: 'uppercase' }}>
          The{' '}
          <span style={{ background: 'linear-gradient(135deg,#ff2e93,#ff7a3c,#ffd23f)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            Family
          </span>
          <br />World Cup
        </h1>
        <p style={{ position: 'relative', margin: '10px 0 0', maxWidth: 560, fontSize: 16, opacity: .85 }}>
          Everyone gets <b>three teams</b> from the draw. Every win, draw and deep run earns points —
          climb the family leaderboard all the way to glory in July.
        </p>
        <Countdown />
      </div>

      {/* Stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginTop: 16 }}>
        {[
          [S.members.length, 'Family players'],
          [`${played}/104`, 'Games played'],
          [totalGoals, 'Goals so far'],
          [48, 'Nations'],
        ].map(([val, label]) => (
          <div key={label as string} style={{
            background: 'var(--surface)', border: '1px solid var(--line)',
            borderRadius: 14, padding: 14, textAlign: 'center',
          }}>
            <b style={{ fontFamily: "'Anton',sans-serif", fontSize: 26, display: 'block' }}>{val}</b>
            <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.5 }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Family Showdown */}
      {showdowns.length > 0 && (
        <ShowdownCard
          showdowns={showdowns}
          nextShowdown={nextShowdown}
          S={S}
          onNavigate={onNavigate}
        />
      )}

      {/* Champion banner */}
      {champ && (
        <div className="card" style={{ marginTop: 18, borderColor: 'var(--gold)', background: 'linear-gradient(135deg,rgba(255,210,63,.18),var(--bg2))' }}>
          <p className="eyebrow">🏆 World Champions</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <TeamFlag code={champ} size={32} />
              <h2 style={{ fontSize: 30, margin: 0 }}>{T[champ].flag} {T[champ].name}</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>Drawn by</div>
              <b style={{ fontSize: 20 }}>{ownerOf(champ, S.members)?.name ?? '—'}</b>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gap: 18, marginTop: 18 }}>
        {/* Leaderboard */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <p className="eyebrow">Family Leaderboard</p>
              <h2 style={{ fontSize: 26, margin: 0 }}>Who's winning?</h2>
            </div>
            {S.members.length > 0 && (
              <button className="btn ghost sm" onClick={() => onNavigate('family')}>See all →</button>
            )}
          </div>
          {lb.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lb.slice(0, 5).map((m, i) => <LeaderRow key={m.name} m={m} i={i} S={S} />)}
            </div>
          ) : (
            <EmptyDraw onNavigate={onNavigate} />
          )}
        </div>

        {/* Upcoming */}
        {S.members.length > 0 && next.length > 0 && (
          <div className="card">
            <p className="eyebrow">Coming up</p>
            <h2 style={{ fontSize: 24, margin: '0 0 14px' }}>
              Next kick-offs{' '}
              <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: "'Hanken Grotesk',sans-serif", fontWeight: 400 }}>
                · your local time
              </span>
            </h2>
            {next.map(m => <MiniMatch key={m.id} m={m} S={S} />)}
            <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => onNavigate('schedule')}>
              Full schedule →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function LeaderRow({ m, i, S }: { m: any; i: number; S: GameState }) {
  const medals = ['🥇','🥈','🥉'];
  const cls = i === 0 ? 'top1' : i === 1 ? 'top2' : i === 2 ? 'top3' : '';
  return (
    <div className={`lrow ${cls}`} style={{ position: 'relative' }}>
      {medals[i] && <div className="medal">{medals[i]}</div>}
      <div className="rank">{i + 1}</div>
      <div style={{
        width: 46, height: 46, borderRadius: 14, flexShrink: 0,
        display: 'grid', placeItems: 'center',
        fontFamily: "'Anton',sans-serif", fontSize: 20, color: '#0a0e1a',
        background: `linear-gradient(135deg,${m.color},${shade(m.color)})`,
      }}>
        {initials(m.name)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <b style={{ fontSize: 17, display: 'block' }}>{m.name}</b>
        <div style={{ display: 'flex', gap: 5, marginTop: 5, flexWrap: 'wrap' }}>
          {m.teams.map((c: string) => {
            const st = stageOf(c, S);
            const out = st === 'out';
            return (
              <span key={c} style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                borderRadius: 999, padding: '3px 9px 3px 4px', fontSize: 11,
                fontWeight: 700, background: 'var(--surface2)', border: '1px solid var(--line)',
                opacity: out ? 0.45 : 1, textDecoration: out ? 'line-through' : undefined,
              }}>
                <TeamFlag code={c} size={14} />
                {T[c].flag} {T[c].name}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ fontFamily: "'Anton',sans-serif", fontSize: 30, textAlign: 'right' }}>
        {m.pts}
        <span style={{ fontSize: 11, color: 'var(--muted)', display: 'block', letterSpacing: 1 }}>PTS</span>
      </div>
    </div>
  );
}

function MiniMatch({ m, S }: { m: any; S: GameState }) {
  const oH = ownerOf(m.home, S.members);
  const oA = ownerOf(m.away, S.members);
  const r = S.results[m.id];
  return (
    <div className={`match ${oH || oA ? 'mine' : ''}`}>
      <div className="side">
        <TeamFlag code={m.home} size={26} />
        <span className="nm">
          {T[m.home].flag} {T[m.home].name}
          {oH && <span className="ow">{oH.name}</span>}
        </span>
      </div>
      <div className="mid">
        {r && r.h != null
          ? <div className="sc">{r.h}–{r.a}</div>
          : <div className="tm">{fmtTime(m.dt, S.tz)}</div>
        }
        <div className="tag">GRP {m.group}</div>
      </div>
      <div className="side away">
        <TeamFlag code={m.away} size={26} />
        <span className="nm">
          {T[m.away].flag} {T[m.away].name}
          {oA && <span className="ow">{oA.name}</span>}
        </span>
      </div>
    </div>
  );
}

function EmptyDraw({ onNavigate }: { onNavigate: (tab: string) => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
      <div style={{ fontSize: 46, marginBottom: 8 }}>🎰</div>
      <p>No teams drawn yet! Head to <b>The Draw</b> to add the family and deal everyone three teams.</p>
      <button className="btn" onClick={() => onNavigate('draw')}>Start the draw</button>
    </div>
  );
}

type Showdown = { m: typeof MATCHES[number]; oH: { name: string; color: string }; oA: { name: string; color: string } };

function CountdownTo({ iso }: { iso: string }) {
  const [txt, setTxt] = useState('');
  useEffect(() => {
    const target = new Date(iso).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { setTxt('NOW'); return; }
      const d = Math.floor(diff / 864e5);
      const h = Math.floor(diff % 864e5 / 36e5);
      const m = Math.floor(diff % 36e5 / 6e4);
      const s = Math.floor(diff % 6e4 / 1e3);
      setTxt(d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m ${String(s).padStart(2, '0')}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);
  return <span className="mono">{txt}</span>;
}

function ShowdownCard({ showdowns, nextShowdown, S, onNavigate }: {
  showdowns: Showdown[];
  nextShowdown: Showdown | null;
  S: GameState;
  onNavigate: (tab: string) => void;
}) {
  const featured = nextShowdown || showdowns[showdowns.length - 1];
  const r = S.results[featured.m.id];
  const finished = r && r.h != null;
  const isLive = r?.live;

  // Who's ahead / won?
  let verdict: string | null = null;
  if (finished) {
    const hOwner = featured.oH.name, aOwner = featured.oA.name;
    if (r!.h! > r!.a!) verdict = `${hOwner} ${isLive ? 'leading' : 'wins it'} 👑`;
    else if (r!.h! < r!.a!) verdict = `${aOwner} ${isLive ? 'leading' : 'wins it'} 👑`;
    else verdict = isLive ? 'All square' : 'Honours even 🤝';
  }

  return (
    <div className="card" style={{
      marginTop: 16, position: 'relative', overflow: 'hidden',
      borderColor: 'var(--magenta)',
      background: 'linear-gradient(135deg,rgba(255,46,147,.16),var(--bg2))',
    }}>
      <div style={{
        position: 'absolute', inset: 0, opacity: .5,
        background: 'radial-gradient(400px 200px at 100% -30%,rgba(255,46,147,.4),transparent 60%)',
        pointerEvents: 'none',
      }} />
      <div style={{ position: 'relative' }}>
        <p className="eyebrow" style={{ color: 'var(--magenta)' }}>
          ⚔️ Family Showdown{showdowns.length > 1 ? ` · ${showdowns.length} on the cards` : ''}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'clamp(12px,4vw,40px)', flexWrap: 'wrap', margin: '6px 0 4px' }}>
          {/* Home side */}
          <div style={{ textAlign: 'center', minWidth: 90 }}>
            <TeamFlag code={featured.m.home} size={44} style={{ margin: '0 auto' }} />
            <div style={{ fontWeight: 800, marginTop: 6 }}>{T[featured.m.home].flag} {T[featured.m.home].name}</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 4, fontSize: 12, fontWeight: 800, color: featured.oH.color }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: featured.oH.color, display: 'inline-block' }} />
              {featured.oH.name}
            </div>
          </div>

          {/* Middle */}
          <div style={{ textAlign: 'center' }}>
            {finished ? (
              <div style={{ fontFamily: "'Anton',sans-serif", fontSize: 40, color: isLive ? 'var(--green)' : 'var(--text)' }}>
                {r!.h}<span style={{ opacity: .4 }}>–</span>{r!.a}
              </div>
            ) : (
              <div style={{
                fontFamily: "'Anton',sans-serif", fontSize: 26, color: 'var(--magenta)',
                background: 'rgba(0,0,0,.25)', borderRadius: 12, padding: '6px 14px',
              }}>VS</div>
            )}
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6, letterSpacing: 1 }}>
              {isLive ? `🔴 LIVE${r?.minute ? ` · ${r.minute}'` : ''}`
                : finished ? 'Full time'
                : <>kicks off in <b style={{ color: 'var(--gold)' }}><CountdownTo iso={featured.m.dt} /></b></>}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted2)', marginTop: 2 }}>
              {fmtTime(featured.m.dt, S.tz)} · Grp {featured.m.group}
            </div>
          </div>

          {/* Away side */}
          <div style={{ textAlign: 'center', minWidth: 90 }}>
            <TeamFlag code={featured.m.away} size={44} style={{ margin: '0 auto' }} />
            <div style={{ fontWeight: 800, marginTop: 6 }}>{T[featured.m.away].flag} {T[featured.m.away].name}</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 4, fontSize: 12, fontWeight: 800, color: featured.oA.color }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: featured.oA.color, display: 'inline-block' }} />
              {featured.oA.name}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 8 }}>
          {verdict
            ? <span style={{ fontWeight: 800, color: 'var(--gold)' }}>{verdict}</span>
            : <span style={{ fontSize: 13, color: 'var(--text)' }}>
                <b>{featured.oH.name}</b> vs <b>{featured.oA.name}</b> — family bragging rights on the line!
              </span>}
        </div>

        {showdowns.length > 1 && (
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            <button className="btn ghost sm" onClick={() => onNavigate('schedule')}>See all clashes →</button>
          </div>
        )}
      </div>
    </div>
  );
}
