"use client";

import Link from "next/link";
import { useRef } from "react";
import { formatScore } from "@/lib/format";
import type { Game } from "@/lib/games/types";

const ACCENT_CLASS: Partial<Record<Game["color"], string>> = {
  magenta: "magenta",
  yellow: "yellow",
};

export function GameCard({ game }: { game: Game }) {
  const tiltRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
  };

  const onLeave = () => {
    const el = tiltRef.current;
    if (el) el.style.transform = "";
  };

  const href = `/juegos/${game.id}`;

  return (
    <div ref={tiltRef} className="card" onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="cover">
        <div className={"cover-bg " + game.cover} aria-hidden="true" />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        {/* The title anchor covers the whole card via ::after, so the card is
            reachable with one tab stop instead of two overlapping ones. */}
        <div className="title">
          <Link href={href} className="card-link">
            {game.title}
          </Link>
        </div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{formatScore(game.best)}</b>
          </div>
          <Link
            href={href}
            className={"btn " + (ACCENT_CLASS[game.color] ?? "")}
            tabIndex={-1}
            aria-hidden="true"
          >
            JUGAR
          </Link>
        </div>
      </div>
    </div>
  );
}
