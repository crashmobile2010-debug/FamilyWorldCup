import { T, GROUPS, MATCHES, SCORE, KOORDER } from './data';
import type { GameState, AnyStage } from './types';

export function groupTeams(g: string): string[] {
  return Object.entries(T)
    .filter(([, t]) => t.group === g)
    .sort(([, a], [, b]) => a.drawPos - b.drawPos)
    .map(([code]) => code);
}

export interface StandingRow {
  c: string; P: number; W: number; D: number; L: number;
  GF: number; GA: number; GD: number; Pts: number;
}

export function computeGroup(g: string, results: GameState['results']): StandingRow[] {
  const tm = groupTeams(g);
  const row: Record<string, StandingRow> = {};
  tm.forEach(c => { row[c] = { c, P:0,W:0,D:0,L:0,GF:0,GA:0,GD:0,Pts:0 }; });
  MATCHES.filter(m => m.group === g).forEach(m => {
    const r = results[m.id];
    if (!r || r.h == null || r.a == null) return;
    const H = row[m.home], A = row[m.away];
    H.P++; A.P++; H.GF += r.h; H.GA += r.a; A.GF += r.a; A.GA += r.h;
    if (r.h > r.a)       { H.W++; A.L++; H.Pts += 3; }
    else if (r.h < r.a)  { A.W++; H.L++; A.Pts += 3; }
    else                 { H.D++; A.D++; H.Pts++; A.Pts++; }
  });
  Object.values(row).forEach(x => x.GD = x.GF - x.GA);
  return Object.values(row).sort((a, b) =>
    b.Pts - a.Pts || b.GD - a.GD || b.GF - a.GF || T[a.c].name.localeCompare(T[b.c].name));
}

export function allGroupsPlayed(results: GameState['results']): boolean {
  return MATCHES.every(m => { const r = results[m.id]; return r && r.h != null && r.a != null; });
}

export function thirdPlaceQualifiers(results: GameState['results']): string[] {
  return GROUPS
    .map(g => computeGroup(g, results)[2])
    .sort((a, b) => b.Pts - a.Pts || b.GD - a.GD || b.GF - a.GF)
    .slice(0, 8)
    .map(x => x.c);
}

export function stageOf(code: string, S: GameState): AnyStage {
  const g = T[code].group;
  const std = computeGroup(g, S.results);
  const idx = std.findIndex(x => x.c === code);
  const ov = S.ko[code];
  if (ov) return ov;
  if (allGroupsPlayed(S.results)) {
    const qualified = idx < 2 || thirdPlaceQualifiers(S.results).includes(code);
    return qualified ? 'R32' : 'out';
  }
  return 'group';
}

export function teamGroupPts(code: string, results: GameState['results']): number {
  let p = 0;
  MATCHES.filter(m => m.home === code || m.away === code).forEach(m => {
    const r = results[m.id];
    if (!r || r.h == null || r.a == null) return;
    const mine = m.home === code ? r.h : r.a;
    const opp  = m.home === code ? r.a : r.h;
    if (mine > opp) p += SCORE.win;
    else if (mine === opp) p += SCORE.draw;
    else p += SCORE.loss;
  });
  return p;
}

export function teamStagePts(code: string, S: GameState): number {
  // +3 for each knockout round the team WINS (advances through).
  // Reaching R16 = won the R32 tie (1 win); champion = won all 5 KO ties.
  const st = stageOf(code, S);
  const order = ['R32', 'R16', 'QF', 'SF', 'F'];
  let wins = 0;
  if (st === 'champ') wins = 5;
  else wins = Math.max(0, order.indexOf(st)); // R32→0, R16→1, QF→2, SF→3, F→4
  return wins * SCORE.koWin;
}

export function teamPts(code: string, S: GameState): number {
  return teamGroupPts(code, S.results) + teamStagePts(code, S);
}

export function memberPts(m: { teams: string[] }, S: GameState): number {
  return m.teams.reduce((sum, c) => sum + teamPts(c, S), 0);
}

export function leaderboard(S: GameState) {
  return [...S.members]
    .map(m => ({ ...m, pts: memberPts(m, S) }))
    .sort((a, b) => b.pts - a.pts || a.name.localeCompare(b.name));
}

export function teamProgress(code: string, S: GameState): number {
  const st = stageOf(code, S);
  const key = st === 'out' ? 'group' : st;
  const i = KOORDER.indexOf(key);
  return Math.min(1, i / (KOORDER.length - 1));
}

export function ownerOf(code: string, members: GameState['members']) {
  return members.find(m => m.teams.includes(code));
}

export function guessTz(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'UTC'; }
}

export function fmtTime(iso: string, tz: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      timeZone: tz, weekday: 'short', hour: 'numeric', minute: '2-digit',
    });
  } catch { return iso; }
}

export function fmtDayKey(iso: string, tz: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      timeZone: tz, weekday: 'long', day: 'numeric', month: 'long',
    });
  } catch { return iso.slice(0, 10); }
}

export function fmtRange(a: string, b: string): string {
  const o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  const A = new Date(a + 'T12:00:00Z').toLocaleDateString(undefined, o);
  const B = new Date(b + 'T12:00:00Z').toLocaleDateString(undefined, o);
  return a === b ? A : `${A} – ${B}`;
}

export function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.6);
  const g = Math.round(((n >> 8) & 255) * 0.6);
  const b = Math.round((n & 255) * 0.6);
  return `rgb(${r},${g},${b})`;
}

export function initials(name: string): string {
  return name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export function shuffle<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
