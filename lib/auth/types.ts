export interface Player {
  /** Display name, uppercase, max 10 chars. */
  name: string;
  /**
   * True for a guest session, which the nav shows like any other session.
   * Guests are playing without an account, so their scores stay in local
   * storage instead of being tied to one.
   */
  guest: boolean;
}

/** A `null` session means nobody is signed in — not even as a guest. */
export type Session = Player | null;
