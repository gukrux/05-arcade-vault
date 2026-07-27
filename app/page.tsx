import type { Metadata } from "next";
import { HomeScreen } from "@/components/home/HomeScreen";
import { RevealObserver } from "@/components/home/RevealObserver";

export const metadata: Metadata = {
  title: "ARCADE VAULT",
  description: "El arcade clásico está de vuelta. Juega gratis en tu navegador.",
};

export default function Page() {
  return (
    <>
      <RevealObserver />
      <HomeScreen />
    </>
  );
}
