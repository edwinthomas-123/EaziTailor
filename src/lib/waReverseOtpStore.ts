import crypto from "crypto";

export interface ChallengeRecord {
  id: string;
  phone: string;
  codeHash: string;
  pollHash: string;
  createdAt: number;
  expiresAt: number;
  verifiedAt: number | null;
}

const g = globalThis as unknown as {
  __eaziWaChallenges?: Map<string, ChallengeRecord>;
  __eaziWaEvents?: Set<string>;
};

export const challenges = (g.__eaziWaChallenges ??= new Map<string, ChallengeRecord>());
export const seenEvents = (g.__eaziWaEvents ??= new Set<string>());

export const DIGITS_ONLY = /^[1-9][0-9]{7,14}$/;
export const VERIFY_CMD = /^VERIFY ([a-f0-9]{32})$/i;

export function sha256(s: string) {
  return crypto.createHash("sha256").update(s).digest("hex");
}

export function safeEq(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

export function cleanDigits(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const d = raw.trim().replace(/^\+/, "").replace(/\D/g, "");
  return DIGITS_ONLY.test(d) ? d : null;
}

export function getWaEnv() {
  return {
    businessNumber: (process.env.WA_BUSINESS_NUMBER || "").replace(/^\+/, "").trim(),
    phoneNumberId: (process.env.WA_PHONE_NUMBER_ID || "").trim(),
    appSecret: (process.env.META_APP_SECRET || "").trim(),
    verifyToken: (process.env.WA_VERIFY_TOKEN || "").trim(),
  };
}
