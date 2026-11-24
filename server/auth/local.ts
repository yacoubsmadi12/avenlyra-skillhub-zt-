import { promisify } from "node:util";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { createLocalSession, getUserByEmail } from "../db";

const scrypt = promisify(scryptCallback);
const PASSWORD_KEY_LENGTH = 64;

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, PASSWORD_KEY_LENGTH)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, encoded: string | null) {
  if (!encoded) return false;
  const [algorithm, salt, key] = encoded.split("$");
  if (algorithm !== "scrypt" || !salt || !key) return false;
  const derivedKey = (await scrypt(password, salt, PASSWORD_KEY_LENGTH)) as Buffer;
  const expected = Buffer.from(key, "hex");
  return expected.length === derivedKey.length && timingSafeEqual(expected, derivedKey);
}

export async function createPasswordSession(email: string, password: string, organizationSlug: string) {
  const user = await getUserByEmail(email, organizationSlug);
  if (!user || user.status !== "active" || !(await verifyPassword(password, user.passwordHash))) return null;
  const sessionId = randomBytes(48).toString("base64url");
  await createLocalSession(user.id, sessionId, new Date(Date.now() + 1000 * 60 * 60 * 24 * 30));
  return { user, sessionId };
}
