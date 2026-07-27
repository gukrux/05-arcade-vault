import type { Metadata } from "next";
import { HallOfFameScreen } from "@/components/hall/HallOfFameScreen";

export const metadata: Metadata = {
  title: "Salón de la Fama · ARCADE VAULT",
  description: "Los nombres que nunca se borran de la pantalla.",
};

export default function HallOfFamePage() {
  return <HallOfFameScreen />;
}
