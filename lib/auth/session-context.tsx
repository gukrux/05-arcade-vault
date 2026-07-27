"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import type { Player, Session } from "./types";

const STORAGE_KEY = "av_user";
/** Display name every guest session carries. */
const GUEST_NAME = "INVITADO";
/** Same-tab companion to the `storage` event, which only fires cross-tab. */
const CHANGE_EVENT = "av:session-change";

function parseSession(raw: string | null): Session {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.name !== "string") return null;
    // A session stored before the guest flag existed has no `guest` key, so it
    // reads as a signed-in player rather than being discarded. The strict
    // comparison also coerces a corrupted flag to false instead of trusting it.
    return { name: parsed.name, guest: parsed.guest === true };
  } catch {
    return null;
  }
}

// useSyncExternalStore compares snapshots by identity, so the parsed object has
// to be memoized against the raw string or every read would loop.
let cachedRaw: string | null = null;
let cachedSession: Session = null;

function getSnapshot(): Session {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage blocked (private mode) — treat as guest.
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSession = parseSession(raw);
  }
  return cachedSession;
}

/** The server has no storage, so it always renders the guest state. */
function getServerSnapshot(): Session {
  return null;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function writeSession(next: Session): void {
  try {
    if (next) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable; nothing to persist.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

interface SessionValue {
  player: Session;
  signIn: (player: Player) => void;
  continueAsGuest: () => void;
  signOut: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const player = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const signIn = useCallback((next: Player) => writeSession(next), []);
  const continueAsGuest = useCallback(
    () => writeSession({ name: GUEST_NAME, guest: true }),
    [],
  );
  const signOut = useCallback(() => writeSession(null), []);

  return (
    <SessionContext.Provider value={{ player, signIn, continueAsGuest, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside a SessionProvider");
  return ctx;
}

/** Normalizes any typed name into the arcade's 10-char uppercase format. */
export function toPlayerName(raw: string): string {
  return (raw || "PLAYER1").toUpperCase().slice(0, 10);
}
