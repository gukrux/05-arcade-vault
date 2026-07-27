import type { NewScoreEntry, ScoreEntry, ScoreRepository } from "./types";

const STORAGE_KEY = "av_scores";

function readAll(): ScoreEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Corrupted or unavailable storage (private mode, quota) — start empty
    // rather than taking the screen down.
    return [];
  }
}

/**
 * Guest-mode adapter. Scores live only in the current browser, which is the
 * documented behaviour for players who never sign in.
 */
export const localStorageScoreRepository: ScoreRepository = {
  async save(entry: NewScoreEntry) {
    if (typeof window === "undefined") return;
    try {
      const all = readAll();
      all.push({ ...entry, at: Date.now() });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Writing failed (quota, disabled storage). The run still ends normally.
    }
  },

  async listByGame(gameId: string) {
    return readAll()
      .filter((e) => e.game === gameId)
      .sort((a, b) => b.score - a.score);
  },
};
