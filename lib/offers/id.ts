import { randomBytes } from "crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function sanitizeCompanyCode(companyName: string): string {
  const cleaned = companyName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);
  return cleaned.length >= 2 ? cleaned : "CORP";
}

function randomCode(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

/**
 * Generates a unique, human-readable OfferTrust ID.
 * Format: OT-{YEAR}-{COMPANY4}-{6_CHAR_TOKEN}
 */
export function generateUniqueOfferId(
  companyName: string,
  year: number = new Date().getUTCFullYear()
): string {
  const companyCode = sanitizeCompanyCode(companyName);
  const token = randomCode(6);
  return `OT-${year}-${companyCode}-${token}`;
}
