import { Resend } from "resend";
import type { ContactMailer, ContactPayload, ContactResult } from "./types";

export const resendMailer: ContactMailer = {
  async send(payload: ContactPayload): Promise<ContactResult> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    const to = process.env.CONTACT_TO_EMAIL;

    if (!apiKey || !from || !to) {
      console.error(
        "[contact] Missing Resend configuration — RESEND_API_KEY, CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL must be set."
      );
      return { status: "failed", message: "No se pudo enviar el mensaje. Intentá de nuevo más tarde." };
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: payload.email,
      subject: `Contacto ARCADE VAULT: ${payload.name}`,
      text: `Nombre: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`,
    });

    if (error) {
      console.error("[contact] Resend send failed:", error);
      return { status: "failed", message: "No se pudo enviar el mensaje. Intentá de nuevo más tarde." };
    }

    return { status: "sent" };
  },
};
