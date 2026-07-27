export type ActivityAccent = "cyan" | "magenta" | "yellow" | "green";

export interface RecentScore {
  player: string;
  game: string;
  score: number;
  when: string;
  accent: ActivityAccent;
}

export interface TopPlayer {
  player: string;
  score: number;
}

/**
 * Fixed placeholder rows for the Home page's "ACTIVIDAD EN VIVO" panel.
 *
 * Frozen literals, not a generator — server and client must render the exact
 * same HTML, so nothing here may depend on Math.random() or Date.now().
 * Replace with a real feed once a backend is wired up (see lib/scores).
 */
export const RECENT_SCORES: RecentScore[] = [
  { player: "NEONFOX", game: "Caída", score: 184220, when: "hace 2 min", accent: "magenta" },
  { player: "PX_KAI", game: "Glotón", score: 96400, when: "hace 5 min", accent: "yellow" },
  { player: "Z3R0COOL", game: "Invasores", score: 54190, when: "hace 8 min", accent: "green" },
  { player: "VAULT_07", game: "Rocas", score: 41200, when: "hace 12 min", accent: "cyan" },
  { player: "GLITCHA", game: "Bloque Buster", score: 28450, when: "hace 18 min", accent: "cyan" },
  { player: "ARKADYA", game: "Serpentina", score: 7820, when: "hace 24 min", accent: "green" },
  { player: "CYBER_LU", game: "Ranaria", score: 18900, when: "hace 31 min", accent: "yellow" },
];

/** Pre-sorted descending — index 0..2 render as top1/top2/top3. */
export const TOP_PLAYERS: TopPlayer[] = [
  { player: "NEONFOX", score: 312840 },
  { player: "PX_KAI", score: 248110 },
  { player: "M00NRYU", score: 196720 },
  { player: "VAULT_07", score: 154300 },
  { player: "GLITCHA", score: 138900 },
];
