"use client";

import { useEffect, useState } from "react";

import { formatScore } from "@/lib/format";
import { scoreRepository, type ScoreEntry } from "@/lib/scores";

/** Only the player's best runs are shown; av_scores is never pruned. */
const MAX_ROWS = 5;

function formatDate(at: number): string {
  const d = new Date(at);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/**
 * The player's own scores, read from the ScoreRepository port after mount.
 *
 * The list starts empty so the server render and the first client render
 * agree — storage only exists in the browser.
 */
export function LocalScores({ gameId }: { gameId: string }) {
  const [entries, setEntries] = useState<ScoreEntry[]>([]);

  useEffect(() => {
    let active = true;

    scoreRepository
      .listByGame(gameId)
      .then((rows) => {
        if (active) setEntries(rows.slice(0, MAX_ROWS));
      })
      .catch(() => {
        // An unreachable backend leaves the block on its empty state rather
        // than taking the screen down.
        if (active) setEntries([]);
      });

    return () => {
      active = false;
    };
  }, [gameId]);

  return (
    <div className="leaderboard leaderboard-local">
      <h3>TUS MARCAS</h3>
      {entries.length === 0 ? (
        <p className="lb-empty">
          Todavía no guardaste ninguna marca en este juego.
        </p>
      ) : (
        entries.map((entry, i) => (
          <div key={`${entry.at}-${i}`} className="lb-row">
            <div className="rk">#{String(i + 1).padStart(2, "0")}</div>
            <div className="pl">
              {entry.name}
              <div className="lb-date">{formatDate(entry.at)}</div>
            </div>
            <div className="sc">{formatScore(entry.score)}</div>
          </div>
        ))
      )}
    </div>
  );
}
