import type { TeamDef, Match } from './types';

export const T: Record<string, TeamDef> = {
  MX:{name:"Mexico",flag:"🇲🇽",group:"A",drawPos:1,c1:"#127a3e",c2:"#e7322f"},
  ZA:{name:"South Africa",flag:"🇿🇦",group:"A",drawPos:2,c1:"#007a4d",c2:"#ffb915"},
  KR:{name:"South Korea",flag:"🇰🇷",group:"A",drawPos:3,c1:"#1a52b0",c2:"#d3203a"},
  CZ:{name:"Czechia",flag:"🇨🇿",group:"A",drawPos:4,c1:"#2a6cd6",c2:"#d7141a"},
  CA:{name:"Canada",flag:"🇨🇦",group:"B",drawPos:1,c1:"#e21b2c",c2:"#f4f4f4"},
  BA:{name:"Bosnia & H.",flag:"🇧🇦",group:"B",drawPos:2,c1:"#1f5fd6",c2:"#fecb00"},
  QA:{name:"Qatar",flag:"🇶🇦",group:"B",drawPos:3,c1:"#8a1538",c2:"#d98aa3"},
  CH:{name:"Switzerland",flag:"🇨🇭",group:"B",drawPos:4,c1:"#e21b2c",c2:"#f4f4f4"},
  BR:{name:"Brazil",flag:"🇧🇷",group:"C",drawPos:1,c1:"#1aa64b",c2:"#ffdf00"},
  MA:{name:"Morocco",flag:"🇲🇦",group:"C",drawPos:2,c1:"#c1272d",c2:"#1a8a4b"},
  HT:{name:"Haiti",flag:"🇭🇹",group:"C",drawPos:3,c1:"#1f3fc4",c2:"#d21034"},
  SCO:{name:"Scotland",flag:"🏴󠁧󠁢󠁳󠁣󠁴󠁿",group:"C",drawPos:4,c1:"#2a6cd6",c2:"#f4f4f4"},
  US:{name:"USA",flag:"🇺🇸",group:"D",drawPos:1,c1:"#3c4cc0",c2:"#d4253b"},
  PY:{name:"Paraguay",flag:"🇵🇾",group:"D",drawPos:2,c1:"#e21b2c",c2:"#1f4fd6"},
  AU:{name:"Australia",flag:"🇦🇺",group:"D",drawPos:3,c1:"#0a9b4e",c2:"#ffd400"},
  TR:{name:"Türkiye",flag:"🇹🇷",group:"D",drawPos:4,c1:"#e8202a",c2:"#f4f4f4"},
  DE:{name:"Germany",flag:"🇩🇪",group:"E",drawPos:1,c1:"#e0b400",c2:"#e23232"},
  CW:{name:"Curaçao",flag:"🇨🇼",group:"E",drawPos:2,c1:"#1f4fd6",c2:"#f6e832"},
  CI:{name:"Côte d'Ivoire",flag:"🇨🇮",group:"E",drawPos:3,c1:"#f77f00",c2:"#16a06a"},
  EC:{name:"Ecuador",flag:"🇪🇨",group:"E",drawPos:4,c1:"#ffd400",c2:"#1f7fd6"},
  NL:{name:"Netherlands",flag:"🇳🇱",group:"F",drawPos:1,c1:"#ff7a18",c2:"#21468b"},
  JP:{name:"Japan",flag:"🇯🇵",group:"F",drawPos:2,c1:"#d12a45",c2:"#f4f4f4"},
  SE:{name:"Sweden",flag:"🇸🇪",group:"F",drawPos:3,c1:"#1f7fc4",c2:"#ffce32"},
  TN:{name:"Tunisia",flag:"🇹🇳",group:"F",drawPos:4,c1:"#e21b2c",c2:"#f4f4f4"},
  BE:{name:"Belgium",flag:"🇧🇪",group:"G",drawPos:1,c1:"#ef3340",c2:"#fdda24"},
  EG:{name:"Egypt",flag:"🇪🇬",group:"G",drawPos:2,c1:"#d4253b",c2:"#caa24a"},
  IR:{name:"Iran",flag:"🇮🇷",group:"G",drawPos:3,c1:"#1ea64b",c2:"#da2128"},
  NZ:{name:"New Zealand",flag:"🇳🇿",group:"G",drawPos:4,c1:"#1f4fd6",c2:"#cc1f3a"},
  ES:{name:"Spain",flag:"🇪🇸",group:"H",drawPos:1,c1:"#c8202b",c2:"#f1bf00"},
  CV:{name:"Cabo Verde",flag:"🇨🇻",group:"H",drawPos:2,c1:"#1f4fd6",c2:"#e2323c"},
  SA:{name:"Saudi Arabia",flag:"🇸🇦",group:"H",drawPos:3,c1:"#0a8a44",c2:"#f4f4f4"},
  UY:{name:"Uruguay",flag:"🇺🇾",group:"H",drawPos:4,c1:"#2a6cd6",c2:"#ffd23f"},
  FR:{name:"France",flag:"🇫🇷",group:"I",drawPos:1,c1:"#2a55c4",c2:"#e7384a"},
  SN:{name:"Senegal",flag:"🇸🇳",group:"I",drawPos:2,c1:"#16a05a",c2:"#fde23c"},
  IQ:{name:"Iraq",flag:"🇮🇶",group:"I",drawPos:3,c1:"#0a9b4e",c2:"#d4253b"},
  NO:{name:"Norway",flag:"🇳🇴",group:"I",drawPos:4,c1:"#d4253b",c2:"#1f3f8b"},
  AR:{name:"Argentina",flag:"🇦🇷",group:"J",drawPos:1,c1:"#74b3e0",c2:"#f6b40e"},
  DZ:{name:"Algeria",flag:"🇩🇿",group:"J",drawPos:2,c1:"#16a05a",c2:"#d4253b"},
  AT:{name:"Austria",flag:"🇦🇹",group:"J",drawPos:3,c1:"#ed2939",c2:"#f4f4f4"},
  JO:{name:"Jordan",flag:"🇯🇴",group:"J",drawPos:4,c1:"#0a9b4e",c2:"#d4253b"},
  PT:{name:"Portugal",flag:"🇵🇹",group:"K",drawPos:1,c1:"#1a8a3e",c2:"#e7322f"},
  CD:{name:"DR Congo",flag:"🇨🇩",group:"K",drawPos:2,c1:"#2a9fe0",c2:"#f7d618"},
  UZ:{name:"Uzbekistan",flag:"🇺🇿",group:"K",drawPos:3,c1:"#1eb53a",c2:"#1f9fc4"},
  CO:{name:"Colombia",flag:"🇨🇴",group:"K",drawPos:4,c1:"#fcd116",c2:"#1f4fd6"},
  EN:{name:"England",flag:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",group:"L",drawPos:1,c1:"#d4253b",c2:"#2a3f9b"},
  HR:{name:"Croatia",flag:"🇭🇷",group:"L",drawPos:2,c1:"#e7202c",c2:"#1f2f96"},
  GH:{name:"Ghana",flag:"🇬🇭",group:"L",drawPos:3,c1:"#16a05a",c2:"#fcd116"},
  PA:{name:"Panama",flag:"🇵🇦",group:"L",drawPos:4,c1:"#1f5fb0",c2:"#d21034"},
};

export const GROUPS = "ABCDEFGHIJKL".split("");

export const DRAW_POOLS = {
  favourites: ['AR','ES','FR','EN','PT','BR','NL','BE','DE'],
  darkHorses: ['CO','NO','EC','MX','MA','SN','HR','JP','US'],
};

export const EVERYONE_ELSE: string[] = Object.keys(T).filter(
  c => !DRAW_POOLS.favourites.includes(c) && !DRAW_POOLS.darkHorses.includes(c)
);

export const DRAW_ROUNDS = [
  {
    num: 1 as const,
    label: 'FAVOURITES',
    subLabel: 'The titans of world football',
    color: '#ffd23f',
    bg: 'rgba(255,210,63,.12)',
    border: 'rgba(255,210,63,.4)',
    teams: DRAW_POOLS.favourites,
  },
  {
    num: 2 as const,
    label: 'DARK HORSES',
    subLabel: 'Teams who could upset anyone',
    color: '#1fe0cf',
    bg: 'rgba(31,224,207,.1)',
    border: 'rgba(31,224,207,.35)',
    teams: DRAW_POOLS.darkHorses,
  },
  {
    num: 3 as const,
    label: 'EVERYONE ELSE',
    subLabel: 'The rest of the world — anyone can shine',
    color: '#3f8cff',
    bg: 'rgba(63,140,255,.1)',
    border: 'rgba(63,140,255,.35)',
    teams: EVERYONE_ELSE,
  },
] as const;

export type DrawRoundNum = 1 | 2 | 3;

/** Which tier a team belongs to (for display badges) */
export function teamTier(code: string): 'favourite' | 'darkHorse' | 'wildcard' {
  if (DRAW_POOLS.favourites.includes(code)) return 'favourite';
  if (DRAW_POOLS.darkHorses.includes(code)) return 'darkHorse';
  return 'wildcard';
}

export const PAL = [
  "#ff2e93","#1fe0cf","#ffd23f","#3f8cff","#21e07a","#ff7a3c",
  "#a86bff","#ff4d5e","#46d3ff","#c0f23c","#ff9ad5","#ffb347",
];

// Family sweepstake points: every group game scores; knockout rounds won add more.
// (This is separate from the real 3/1/0 football points used for group qualification.)
export const SCORE = { win:3, draw:2, loss:1, koWin:3 };

export const KO_ROUNDS = [
  {key:"R32",name:"Round of 32",   from:"2026-06-28",to:"2026-07-03",reachPts:10,pts:15},
  {key:"R16",name:"Round of 16",   from:"2026-07-04",to:"2026-07-07",reachPts:15,pts:25},
  {key:"QF", name:"Quarter-Finals",from:"2026-07-09",to:"2026-07-11",reachPts:25,pts:40},
  {key:"SF", name:"Semi-Finals",   from:"2026-07-14",to:"2026-07-15",reachPts:40,pts:60},
  {key:"F",  name:"Final",         from:"2026-07-19",to:"2026-07-19",reachPts:60,pts:100},
];

export const KOORDER: string[] = ["group","R32","R16","QF","SF","F","champ"];

export const KOLABEL: Record<string,string> = {
  group:"In groups", R32:"Round of 32", R16:"Round of 16",
  QF:"Quarter-Finals", SF:"Semi-Finals", F:"Final",
  champ:"CHAMPIONS!", out:"Eliminated",
};

// Round-robin pairing indices per matchday
const RR = [[[0,1],[2,3]], [[0,2],[3,1]], [[0,3],[1,2]]];

const SCHED: Record<string,[string,string]> = {
  A00:["2026-06-11T15:00:00-04:00","Estadio Azteca, Mexico City"],
  A01:["2026-06-11T22:00:00-04:00","Estadio Akron, Guadalajara"],
  A10:["2026-06-18T12:00:00-04:00","Mercedes-Benz Stadium, Atlanta"],
  A11:["2026-06-18T21:00:00-04:00","Estadio Akron, Guadalajara"],
  A20:["2026-06-24T16:00:00-04:00","Estadio Azteca, Mexico City"],
  A21:["2026-06-24T16:00:00-04:00","Estadio Akron, Guadalajara"],
  B00:["2026-06-12T15:00:00-04:00","BMO Field, Toronto"],
  B01:["2026-06-14T00:00:00-04:00","Levi's Stadium, SF Bay Area"],
  B10:["2026-06-18T18:00:00-04:00","BC Place, Vancouver"],
  B11:["2026-06-18T15:00:00-04:00","SoFi Stadium, Los Angeles"],
  B20:["2026-06-24T20:00:00-04:00","BMO Field, Toronto"],
  B21:["2026-06-24T20:00:00-04:00","BC Place, Vancouver"],
  C00:["2026-06-13T15:00:00-04:00","MetLife Stadium, New York/NJ"],
  C01:["2026-06-13T21:00:00-04:00","Gillette Stadium, Boston"],
  C10:["2026-06-19T21:00:00-04:00","Lincoln Financial Field, Philadelphia"],
  C11:["2026-06-19T18:00:00-04:00","Gillette Stadium, Boston"],
  C20:["2026-06-25T12:00:00-04:00","MetLife Stadium, New York/NJ"],
  C21:["2026-06-25T12:00:00-04:00","Gillette Stadium, Boston"],
  D00:["2026-06-12T21:00:00-04:00","SoFi Stadium, Los Angeles"],
  D01:["2026-06-13T18:00:00-04:00","BC Place, Vancouver"],
  D10:["2026-06-19T15:00:00-04:00","Lumen Field, Seattle"],
  D11:["2026-06-20T00:00:00-04:00","Levi's Stadium, SF Bay Area"],
  D20:["2026-06-25T16:00:00-04:00","SoFi Stadium, Los Angeles"],
  D21:["2026-06-25T16:00:00-04:00","Lumen Field, Seattle"],
  E00:["2026-06-14T13:00:00-04:00","NRG Stadium, Houston"],
  E01:["2026-06-14T16:00:00-04:00","Lincoln Financial Field, Philadelphia"],
  E10:["2026-06-20T13:00:00-04:00","NRG Stadium, Houston"],
  E11:["2026-06-20T16:00:00-04:00","Lincoln Financial Field, Philadelphia"],
  E20:["2026-06-26T12:00:00-04:00","NRG Stadium, Houston"],
  E21:["2026-06-26T12:00:00-04:00","Arrowhead Stadium, Kansas City"],
  F00:["2026-06-14T19:00:00-04:00","AT&T Stadium, Dallas"],
  F01:["2026-06-14T22:00:00-04:00","Estadio BBVA, Monterrey"],
  F10:["2026-06-20T19:00:00-04:00","AT&T Stadium, Dallas"],
  F11:["2026-06-20T22:00:00-04:00","Estadio BBVA, Monterrey"],
  F20:["2026-06-26T16:00:00-04:00","AT&T Stadium, Dallas"],
  F21:["2026-06-26T16:00:00-04:00","Estadio BBVA, Monterrey"],
  G00:["2026-06-15T15:00:00-04:00","Lumen Field, Seattle"],
  G01:["2026-06-15T21:00:00-04:00","SoFi Stadium, Los Angeles"],
  G10:["2026-06-21T15:00:00-04:00","Lumen Field, Seattle"],
  G11:["2026-06-21T21:00:00-04:00","SoFi Stadium, Los Angeles"],
  G20:["2026-06-27T12:00:00-04:00","Lumen Field, Seattle"],
  G21:["2026-06-27T12:00:00-04:00","BC Place, Vancouver"],
  H00:["2026-06-15T12:00:00-04:00","Mercedes-Benz Stadium, Atlanta"],
  H01:["2026-06-15T18:00:00-04:00","Hard Rock Stadium, Miami"],
  H10:["2026-06-21T12:00:00-04:00","Mercedes-Benz Stadium, Atlanta"],
  H11:["2026-06-21T18:00:00-04:00","Hard Rock Stadium, Miami"],
  H20:["2026-06-27T16:00:00-04:00","Mercedes-Benz Stadium, Atlanta"],
  H21:["2026-06-27T16:00:00-04:00","Hard Rock Stadium, Miami"],
  I00:["2026-06-16T15:00:00-04:00","MetLife Stadium, New York/NJ"],
  I01:["2026-06-16T18:00:00-04:00","Gillette Stadium, Boston"],
  I10:["2026-06-22T15:00:00-04:00","MetLife Stadium, New York/NJ"],
  I11:["2026-06-22T18:00:00-04:00","Gillette Stadium, Boston"],
  I20:["2026-06-24T12:00:00-04:00","MetLife Stadium, New York/NJ"],
  I21:["2026-06-24T12:00:00-04:00","Lincoln Financial Field, Philadelphia"],
  J00:["2026-06-16T21:00:00-04:00","Arrowhead Stadium, Kansas City"],
  J01:["2026-06-17T00:00:00-04:00","Levi's Stadium, SF Bay Area"],
  J10:["2026-06-22T21:00:00-04:00","Arrowhead Stadium, Kansas City"],
  J11:["2026-06-23T00:00:00-04:00","Levi's Stadium, SF Bay Area"],
  J20:["2026-06-27T20:00:00-04:00","Arrowhead Stadium, Kansas City"],
  J21:["2026-06-27T20:00:00-04:00","Levi's Stadium, SF Bay Area"],
  K00:["2026-06-17T13:00:00-04:00","NRG Stadium, Houston"],
  K01:["2026-06-17T22:00:00-04:00","Estadio Azteca, Mexico City"],
  K10:["2026-06-23T13:00:00-04:00","NRG Stadium, Houston"],
  K11:["2026-06-23T22:00:00-04:00","Estadio Azteca, Mexico City"],
  K20:["2026-06-26T20:00:00-04:00","NRG Stadium, Houston"],
  K21:["2026-06-26T20:00:00-04:00","Estadio Azteca, Mexico City"],
  L00:["2026-06-17T16:00:00-04:00","AT&T Stadium, Dallas"],
  L01:["2026-06-17T19:00:00-04:00","BMO Field, Toronto"],
  L10:["2026-06-23T16:00:00-04:00","AT&T Stadium, Dallas"],
  L11:["2026-06-23T19:00:00-04:00","BMO Field, Toronto"],
  L20:["2026-06-25T20:00:00-04:00","AT&T Stadium, Dallas"],
  L21:["2026-06-25T20:00:00-04:00","BMO Field, Toronto"],
};

function groupTeams(g: string): string[] {
  return Object.entries(T)
    .filter(([,t]) => t.group === g)
    .sort(([,a],[,b]) => a.drawPos - b.drawPos)
    .map(([code]) => code);
}

export const MATCHES: Match[] = [];
GROUPS.forEach(g => {
  const tm = groupTeams(g);
  (RR as number[][][]).forEach((pairs, md) => {
    pairs.forEach((p, pi) => {
      const key = `${g}${md}${pi}`;
      const sc = SCHED[key] ?? ["2026-06-27T16:00:00-04:00","TBC"];
      MATCHES.push({
        id: `G${key}`, stage: 'group', group: g, md: md + 1,
        home: tm[p[0]], away: tm[p[1]], dt: sc[0], venue: sc[1],
      });
    });
  });
});
MATCHES.sort((a, b) => new Date(a.dt).getTime() - new Date(b.dt).getTime());
