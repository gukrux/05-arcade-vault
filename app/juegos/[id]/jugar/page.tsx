import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GamePlayerScreen } from "@/components/player/GamePlayerScreen";
import { GAMES, findGame } from "@/lib/games/catalog";

interface Props {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const game = findGame(id);
  if (!game) return {};
  return { title: `Jugando ${game.title} · ARCADE VAULT` };
}

export default async function PlayPage({ params }: Props) {
  const { id } = await params;
  const game = findGame(id);
  if (!game) notFound();

  return <GamePlayerScreen game={game} />;
}
