import { localStorageScoreRepository } from "./local-storage-repository";
import type { ScoreRepository } from "./types";

/**
 * THE BACKEND SEAM.
 *
 * Every screen reads scores through this one binding, so wiring a real backend
 * is a single-line change here — implement ScoreRepository against REST or
 * Supabase and swap the export. Nothing else in the app needs to know.
 */
export const scoreRepository: ScoreRepository = localStorageScoreRepository;

export type { NewScoreEntry, ScoreEntry, ScoreRepository } from "./types";
