export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot. Must be empty — bots fill it, humans never see it. */
  website: string;
}

export type ContactResult =
  | { status: "sent" }
  | { status: "invalid"; message: string }
  | { status: "rate-limited"; message: string }
  | { status: "failed"; message: string };

export interface ContactMailer {
  send(payload: ContactPayload): Promise<ContactResult>;
}
