"use server";

import { headers } from "next/headers";
import { contactMailer } from "./index";
import { checkRateLimit } from "./rate-limit";
import type { ContactResult } from "./types";
import { validateContactPayload } from "./validation";

export async function sendContactMessage(input: unknown): Promise<ContactResult> {
  const validated = validateContactPayload(input);

  if ("status" in validated) {
    return validated;
  }

  if (validated.website) {
    return { status: "sent" };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (!checkRateLimit(ip)) {
    return {
      status: "rate-limited",
      message: "Superaste el límite de mensajes por hora. Probá de nuevo más tarde.",
    };
  }

  return contactMailer.send(validated);
}
