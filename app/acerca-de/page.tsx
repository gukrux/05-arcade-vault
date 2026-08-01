import type { Metadata } from "next";
import { AboutScreen } from "@/components/about/AboutScreen";
import { RevealObserver } from "@/components/home/RevealObserver";

export const metadata: Metadata = {
  title: "Acerca de",
  description: "La misión detrás de ARCADE VAULT y cómo contactarnos.",
};

export default function Page() {
  return (
    <>
      <RevealObserver />
      <AboutScreen />
    </>
  );
}
