import { resendMailer } from "./resend-mailer";
import type { ContactMailer } from "./types";

/**
 * THE MAIL SEAM.
 *
 * The contact form sends through this one binding, so swapping providers is a
 * single-line change here — implement ContactMailer against another service
 * and swap the export. Nothing else in the app needs to know.
 */
export const contactMailer: ContactMailer = resendMailer;

export type { ContactMailer, ContactPayload, ContactResult } from "./types";
