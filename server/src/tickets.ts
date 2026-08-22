import { randomBytes } from "node:crypto";
import QRCode from "qrcode";

export const TICKET_PREFIX = "eventlab:";

export function generateTicketCode() {
  return randomBytes(18).toString("base64url");
}

export function ticketQrPayload(code: string) {
  return `${TICKET_PREFIX}${code}`;
}

export function parseTicketInput(raw: string) {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (lower.startsWith(TICKET_PREFIX)) {
    return trimmed.slice(TICKET_PREFIX.length).trim();
  }
  return trimmed;
}

export function toQrDataUrl(payload: string) {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 360,
    color: { dark: "#16130a", light: "#ffffff" },
  });
}
