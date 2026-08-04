import type { ContactPayload, ContactResult } from "./types";

const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 160;
const MAX_MESSAGE_LENGTH = 2000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContactPayload(input: unknown): ContactResult | ContactPayload {
  if (typeof input !== "object" || input === null) {
    return { status: "invalid", message: "Datos de formulario inválidos." };
  }

  const record = input as Record<string, unknown>;
  const name = readString(record.name);
  const email = readString(record.email);
  const message = readString(record.message);
  const website = readString(record.website);

  if (!name || !email || !message) {
    return { status: "invalid", message: "Completá todos los campos." };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { status: "invalid", message: "El nombre es demasiado largo." };
  }

  if (email.length > MAX_EMAIL_LENGTH) {
    return { status: "invalid", message: "El correo es demasiado largo." };
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return { status: "invalid", message: "El mensaje es demasiado largo." };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { status: "invalid", message: "El correo no tiene un formato válido." };
  }

  return { name, email, message, website };
}
