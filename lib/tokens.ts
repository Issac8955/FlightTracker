import { createHash, randomBytes } from "crypto";

export function createToken() { return randomBytes(32).toString("base64url"); }
export function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function tokenExpiry(hours = 24) { return new Date(Date.now() + hours * 60 * 60 * 1000); }
