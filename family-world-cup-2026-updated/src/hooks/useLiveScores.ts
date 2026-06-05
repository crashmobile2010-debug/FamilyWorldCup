import { useState, useEffect, useCallback, useRef } from 'react';
import { T, MATCHES } from '../data';
import type { MatchResult } from '../types';

/**
 * Live score auto-updater.
 *
 * Source: ESPN's public (no-key) scoreboard JSON for the FIFA World Cup
 * (`soccer/fifa.world`). It returns permissive CORS headers, so the browser
 * can read it directly; if a network/CORS hiccup occurs we retry through a
 * read-only proxy. Scores are matched to our fixtures by team name + date and
 * surfaced as an overlay that flows into the tables, points and leaderboard
 * automatically — no one has to type anything once the tournament is live.
 *
 * (FIFA itself doesn't publish an open, browser-readable live-score feed,
 * which is why ESPN's free endpoint is used. The league slug below is the
 * only thing you'd ever need to change.)
 */

const LEAGUE = 'fifa.world';
const RANGE = '20260611-20260719'; // whole tournament window
const DIRECT = `https://site.api.espn.com/apis/site/v2/sports/soccer/${LEAGUE}/scoreboard?dates=${RANGE}&limit=200`;
const PROXY = `https://api.allorigins.win/raw?url=${encodeURIComponent(DIRECT)}`;
const POLL_MS = 60_000; // refresh every minute

export type LiveStatus = 'idle' | 'live' | 'error';

export interface LiveScores {
  scores: Record<string, MatchResult>;
  status: LiveStatus;
  lastUpdated: number | null;
  liveCount: number;
}

/* ---- team-name matching -------------------------------------------------- */
const strip = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');

// Aliases for names ESPN may use that differ from ours. Keys are stripped.
const ALIASES: Record<string, string> = {
  unitedstates: 'US', usa: 'US', usmnt: 'US',
  southkorea: 'KR', korearepublic: 'KR', republicofkorea: 'KR',
  ivorycoast: 'CI', cotedivoire: 'CI',
  turkey: 'TR', turkiye: 'TR',
  czechrepublic: 'CZ', czechia: 'CZ',
  bosniaherzegovina: 'BA', bosniaandherzegovina: 'BA', bosnia: 'BA',
  capeverde: 'CV', capeverdeislands: 'CV', caboverde: 'CV',
  iriran: 'IR', iran: 'IR',
  drcongo: 'CD', congodr: 'CD', democraticrepublicofthecongo: 'CD', drcongodemocraticrepublic: 'CD',
  saudiarabia: 'SA',
  newzealand: 'NZ',
  southafrica: 'ZA',
};

// Build a lookup from every team's own name + flag-stripped name to its code.
const NAME_TO_CODE: Record<string, string> = {};
Object.entries(T).forEach(([code, t]) => {
  NAME_TO_CODE[strip(t.name)] = code;
});

export function codeFromName(name: string): string | null {
  const k = strip(name);
  if (NAME_TO_CODE[k]) return NAME_TO_CODE[k];
  if (ALIASES[k]) return ALIASES[k];
  // last resort: startsWith match (e.g. "Korea" → none; "Mexico…" → MX)
  const hit = Object.keys(NAME_TO_CODE).find(n => n.startsWith(k) || k.startsWith(n));
  return hit ? NAME_TO_CODE[hit] : null;
}

// Index our fixtures by an unordered team-pair key for fast lookup.
const FIXTURE_BY_PAIR: Record<string, typeof MATCHES[number]> = {};
MATCHES.forEach(m => { FIXTURE_BY_PAIR[[m.home, m.away].sort().join('|')] = m; });

interface EspnCompetitor { homeAway: 'home' | 'away'; score?: string; team?: { displayName?: string; shortDisplayName?: string; name?: string } }
interface EspnEvent { date?: string; competitions?: { competitors?: EspnCompetitor[]; status?: EspnStatus }[]; status?: EspnStatus }
interface EspnStatus { type?: { state?: string; completed?: boolean }; displayClock?: string; period?: number }

function parseMinute(status?: EspnStatus): number | undefined {
  if (!status) return undefined;
  const dc = status.displayClock || '';
  const n = parseInt(dc, 10);
  if (!isNaN(n) && n > 0) return n;
  if (status.period === 2) return 46;
  if (status.period === 1) return 1;
  return undefined;
}

export function useLiveScores(enabled = true): LiveScores {
  const [scores, setScores] = useState<Record<string, MatchResult>>({});
  const [status, setStatus] = useState<LiveStatus>('idle');
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const poll = useCallback(async () => {
    const tryFetch = async (url: string) => {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    };

    let json: { events?: EspnEvent[] };
    try {
      json = await tryFetch(DIRECT);
    } catch {
      try { json = await tryFetch(PROXY); }
      catch { setStatus('error'); return; }
    }

    try {
      const next: Record<string, MatchResult> = {};
      (json.events || []).forEach(ev => {
        const comp = ev.competitions?.[0];
        const cs = comp?.competitors || [];
        const home = cs.find(c => c.homeAway === 'home');
        const away = cs.find(c => c.homeAway === 'away');
        const hName = home?.team?.displayName || home?.team?.name;
        const aName = away?.team?.displayName || away?.team?.name;
        if (!hName || !aName) return;
        const hCode = codeFromName(hName);
        const aCode = codeFromName(aName);
        if (!hCode || !aCode) return;

        const fixture = FIXTURE_BY_PAIR[[hCode, aCode].sort().join('|')];
        if (!fixture) return; // knockout ties aren't in our group fixture list

        const st = comp?.status || ev.status;
        const state = st?.type?.state; // 'pre' | 'in' | 'post'
        if (state === 'pre') return;   // not started — leave as scheduled

        const hScore = parseInt(home?.score ?? '', 10);
        const aScore = parseInt(away?.score ?? '', 10);
        if (isNaN(hScore) || isNaN(aScore)) return;

        // Align ESPN home/away to OUR fixture's home/away
        const homeIsFixtureHome = fixture.home === hCode;
        const h = homeIsFixtureHome ? hScore : aScore;
        const a = homeIsFixtureHome ? aScore : hScore;
        const isLive = state === 'in';

        next[fixture.id] = {
          h, a,
          live: isLive,
          minute: isLive ? parseMinute(st) : undefined,
        };
      });
      setScores(next);
      setStatus('live');
      setLastUpdated(Date.now());
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    poll();
    timer.current = setInterval(poll, POLL_MS);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [enabled, poll]);

  const liveCount = Object.values(scores).filter(s => s.live).length;
  return { scores, status, lastUpdated, liveCount };
}

/** Merge manual (committed) results over live ones. Manual entries always win. */
export function mergeResults(
  manual: Record<string, MatchResult>,
  live: Record<string, MatchResult>,
): Record<string, MatchResult> {
  const out: Record<string, MatchResult> = { ...live };
  for (const [id, r] of Object.entries(manual)) {
    if (r && r.h != null && r.a != null) out[id] = r; // committed manual score wins
    else if (!out[id]) out[id] = r;                   // keep partial only if no live
  }
  return out;
}
