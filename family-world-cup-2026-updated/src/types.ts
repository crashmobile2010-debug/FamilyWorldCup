export interface TeamDef {
  name: string;
  flag: string;
  group: string;
  drawPos: number;
  c1: string;
  c2: string;
}

export interface Member {
  name: string;
  color: string;
  teams: string[];
}

export interface MatchResult {
  h: number | null;
  a: number | null;
  live?: boolean;
  minute?: number;
}

export interface Match {
  id: string;
  stage: 'group';
  group: string;
  md: number;
  home: string;
  away: string;
  dt: string;
  venue: string;
}

export type KoStage = 'R32' | 'R16' | 'QF' | 'SF' | 'F' | 'champ' | 'out';
export type AnyStage = 'group' | KoStage;

export interface GameState {
  members: Member[];
  results: Record<string, MatchResult>;
  ko: Record<string, KoStage>;
  drawn: boolean;
  drawRound: number; // 0=none, 1=favourites done, 2=+dark horses, 3=complete
  tz: string;
}
