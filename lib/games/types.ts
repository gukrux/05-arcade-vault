export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

/** Accent used by the game's primary call-to-action button. */
export type GameAccent = "cyan" | "magenta" | "yellow" | "green";

export interface Game {
  id: string;
  title: string;
  /** One-line pitch shown on the library card. */
  short: string;
  /** Full description shown on the detail screen. */
  long: string;
  cat: GameCategory;
  /** Class name of the pure-CSS cover art generator (see app/styles/covers.css). */
  cover: string;
  color: GameAccent;
  best: number;
  plays: string;
}

/** Category filter values, including the "all" pseudo-category. */
export type CategoryFilter = "TODOS" | GameCategory;
