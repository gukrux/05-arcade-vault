"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = ".reveal";
const REVEAL_THRESHOLD = 0.12;

// Tags <html> so home.css only hides .reveal sections once this has mounted —
// without JavaScript the attribute never appears and the page stays visible.
export function RevealObserver() {
  useEffect(() => {
    document.documentElement.setAttribute("data-reveal", "on");

    const targets = document.querySelectorAll(REVEAL_SELECTOR);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: REVEAL_THRESHOLD },
    );
    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      document.documentElement.removeAttribute("data-reveal");
    };
  }, []);

  return null;
}
