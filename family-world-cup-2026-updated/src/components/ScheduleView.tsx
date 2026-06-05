import { useState } from 'react';
import type { GameState } from '../types';
import { MATCHES, GROUPS, T } from '../data';
import { ownerOf, fmtTime, fmtDayKey } from '../scoring';
import { TeamFlag } from './TeamBadge';

interface Props { S: GameState; }

export function ScheduleView({ S }: Props) {
  const [filterMine, setFilterMine] = useState(false);
  const [filterGroup, setFilterGroup] = useState('all');

  let list = MATCHES.slice();
  if (filterGroup !== 'all') list = list.filter(m => m.group === filterGroup);
  if (filterMine) list = list.filter(m => ownerOf(m.home, S.members) || ownerOf(m.away, S.members));

  const days: Record<string, typeof MATCHES> = {};
  list.forEach(m => {
    const k = fmtDayKey(m.dt, S.tz);
    (days[k] = days[k] ?? []).push(m);
  });

  return (
    <div>
      <p className="eyebrow">Group Stage · 11–27 June</p>
      <h2 style={{ fontSize: 30, margin: '0 0 4px' }}>Match schedule</h2>
      <p style={{ color: 'var(--muted)', margin: '0 0 16px' }}>
        All times in <b>{S.tz.split('/').pop()!.replace('_', ' ')}</b> — change it up top.
        Pink-edged games feature a family team.
      </p>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button className={`fbtn ${filterMine ? 'on' : ''}`} onClick={() => setFilterMine(v => !v)}>
          {filterMine ? '★' : '☆'} Family teams only
        </button>
        <button className={`fbtn ${filterGroup === 'all' ? 'on' : ''}`} onClick={() => setFilterGroup('all')}>
          All groups
        </button>
        {GROUPS.map(g => (
          <button key={g} className={`fbtn ${filterGroup === g ? 'on' : ''}`} onClick={() => setFilterGroup(g)}>
            {g}
          </button>
        ))}
      </div>

      {Object.keys(days).length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
          <div style={{ fontSize: 46 }}>📭</div>
          <p>No matches match that filter.</p>
        </div>
      ) : (
        Object.entries(days).map(([day, ms]) => (
          <div key={day} style={{ marginBottom: 22 }}>
            <DayHead label={day} />
            {ms.map(m => <ScheduleMatch key={m.id} m={m} S={S} />)}
          </div>
        ))
      )}
    </div>
  );
}

function DayHead({ label }: { label: string }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 10px',
      fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 800,
    }}>
      {label}
      <span style={{ flex: 1, height: 1, background: 'var(--line)', display: 'block' }} />
    </div>
  );
}

function ScheduleMatch({ m, S }: { m: typeof MATCHES[0]; S: GameState }) {
  const r = S.results[m.id];
  const played = r && r.h != null;
  const live = r?.live;
  const oH = ownerOf(m.home, S.members);
  const oA = ownerOf(m.away, S.members);

  return (
    <div className={`match ${oH || oA ? 'mine' : ''}`} style={{ marginBottom: 8, position: 'relative' }}>
      {live && (
        <div style={{
          position: 'absolute', top: 6, right: 6,
          background: '#21e07a', color: '#042010', fontSize: 10, fontWeight: 800,
          borderRadius: 999, padding: '2px 8px', letterSpacing: 1,
          animation: 'pulse 1.4s ease-in-out infinite',
        }}>
          LIVE {r?.minute ? `${r.minute}'` : ''}
        </div>
      )}
      <div className="side">
        <TeamFlag code={m.home} size={26} />
        <span className="nm">
          {T[m.home].flag} {T[m.home].name}
          {oH && <span className="ow">{oH.name}</span>}
        </span>
      </div>
      <div className="mid">
        {played
          ? <div className="sc" style={{ color: live ? 'var(--green)' : undefined }}>{r!.h}–{r!.a}</div>
          : <div className="tm">{fmtTime(m.dt, S.tz)}</div>
        }
        <div style={{ fontSize: 10, color: 'var(--muted2)', marginTop: 2 }}>{m.venue}</div>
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
