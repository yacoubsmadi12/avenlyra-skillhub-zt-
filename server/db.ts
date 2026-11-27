import { and, eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { authSessions, organizations, type InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let pool: Pool | null = null;
let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  const connectionString = process.env.POSTGRES_DATABASE_URL;
  if (!_db && connectionString) {
    try {
      pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 });
      _db = drizzle(pool);
    } catch (error) {
      console.warn("[Database] Failed to connect to PostgreSQL:", error);
      pool = null;
      _db = null;
    }
  }
  return _db;
}

export async function closeDb() {
  if (pool) await pool.end();
  pool = null;
  _db = null;
}

export async function getOrganizationBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(organizations).where(eq(organizations.slug, slug)).limit(1);
  return result[0];
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function getUserByEmail(email: string, organizationSlug?: string) {
  const db = await getDb();
  if (!db) return undefined;
  const identifier = email.toLowerCase().trim();
  const conditions = [or(eq(users.email, identifier), eq(users.username, identifier))!];
  if (organizationSlug) {
    const organization = await getOrganizationBySlug(organizationSlug);
    if (!organization) return undefined;
    conditions.push(eq(users.organizationId, organization.id));
  }
  const result = await db.select().from(users).where(and(...conditions)).limit(1);
  return result[0];
}

export async function createLocalSession(userId: number, sessionId: string, expiresAt: Date) {
  const db = await getDb();
  if (!db) throw new Error("PostgreSQL is not configured. Set POSTGRES_DATABASE_URL.");
  await db.insert(authSessions).values({ id: sessionId, userId, expiresAt });
}

export async function getUserBySession(sessionId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({ user: users, session: authSessions }).from(authSessions).innerJoin(users, eq(authSessions.userId, users.id)).where(eq(authSessions.id, sessionId)).limit(1);
  const row = result[0];
  if (!row) return undefined;
  if (row.session.expiresAt.getTime() <= Date.now()) {
    await db.delete(authSessions).where(eq(authSessions.id, sessionId));
    return undefined;
  }
  return row.user;
}

export async function deleteLocalSession(sessionId: string) {
  const db = await getDb();
  if (!db) return;
  await db.delete(authSessions).where(eq(authSessions.id, sessionId));
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.organizationId || !user.email) throw new Error("organizationId and email are required");
  const db = await getDb();
  if (!db) throw new Error("PostgreSQL is not configured. Set POSTGRES_DATABASE_URL.");
  const existing = await getUserByEmail(user.email);
  if (existing) {
    await db.update(users).set({ ...user, updatedAt: new Date() }).where(eq(users.id, existing.id));
  } else {
    await db.insert(users).values({ ...user, email: user.email.toLowerCase().trim() });
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export function isPostgresConfigured() {
  return Boolean(process.env.POSTGRES_DATABASE_URL || ENV.postgresDatabaseUrl);
}
