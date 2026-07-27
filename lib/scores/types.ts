export interface ScoreEntry {
  /** Game id this score belongs to. */
  game: string;
  /** Display name, uppercase, max 10 chars. */
  name: string;
  score: number;
  /** Unix epoch in milliseconds. */
  at: number;
}

export type NewScoreEntry = Omit<ScoreEntry, "at">;

/**
 * The port every score backend implements.
 *
 * Methods are async even though the current adapter is synchronous
 * localStorage — that way swapping in REST or Supabase changes only
 * lib/scores/index.ts, never a call site.
 */
export interface ScoreRepository {
  save(entry: NewScoreEntry): Promise<void>;
  listByGame(gameId: string): Promise<ScoreEntry[]>;
}
