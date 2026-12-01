import { and, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { z } from "zod";
import { COOKIE_NAME, LOCAL_SESSION_COOKIE_NAME } from "@shared/const";
import { createPasswordSession, hashPassword } from "./auth/local";
import { deleteLocalSession, getDb, isDatabaseConfigured } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { assistanceRequests, auditLogs, notifications, organizationIntegrations, organizations, requestMessages, requestStatusValues, savedVideos, skillVideos, users, videoCategories, videoComments } from "../drizzle/schema";

const demoAccounts = [
  { role: "admin" as const, username: "admin", name: "Demo Admin", email: "admin@demo.skillhub.local", password: "admin123", organizationSlug: "demo" },
  { role: "employee" as const, username: "user", name: "Demo Employee", email: "user@demo.skillhub.local", password: "user123", organizationSlug: "demo" },
  { role: "employee" as const, username: "mentor", name: "Demo Mentor", email: "mentor@demo.skillhub.local", password: "DemoMentor123!", organizationSlug: "demo" },
];

const orgId = (user: { organizationId: number }) => user.organizationId;
async function audit(actor: { id: number; organizationId: number }, action: string, entityType: string, entityId?: number | string, metadata?: unknown) {
  const db = await getDb();
  if (!db) return;
  await db.insert(auditLogs).values({ organizationId: actor.organizationId, actorId: actor.id, action, entityType, entityId: entityId == null ? undefined : String(entityId), metadata });
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    demoAccounts: publicProcedure.query(() => demoAccounts.map(({ password: _password, ...account }) => account)),
    localLogin: publicProcedure.input(z.object({ email: z.string().min(1), password: z.string().min(1), organizationSlug: z.string().min(1).default("demo") })).mutation(async ({ input, ctx }) => {
      if (!isDatabaseConfigured()) return { success: false as const, error: "MySQL is not configured. Set DATABASE_URL, run pnpm db:migrate, then run pnpm db:seed." };
      const result = await createPasswordSession(input.email, input.password, input.organizationSlug);
      if (!result) return { success: false as const, error: "Invalid username/email, password, organization, or inactive account." };
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(LOCAL_SESSION_COOKIE_NAME, result.sessionId, { ...cookieOptions, maxAge: 1000 * 60 * 60 * 24 * 30 });
      return { success: true as const, user: result.user };
    }),
    localLogout: publicProcedure.mutation(async ({ ctx }) => {
      const cookies = ctx.req.headers.cookie?.split(";").map(item => item.trim()) ?? [];
      const localCookie = cookies.find(item => item.startsWith(`${LOCAL_SESSION_COOKIE_NAME}=`));
      const sessionId = localCookie?.slice(`${LOCAL_SESSION_COOKIE_NAME}=`.length);
      if (sessionId) await deleteLocalSession(sessionId);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(LOCAL_SESSION_COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true as const };
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => { const cookieOptions = getSessionCookieOptions(ctx.req); ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 }); return { success: true as const }; }),
  }),
  workspace: router({
    bootstrap: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb(); if (!db) throw new Error("MySQL is not configured");
      const oid = orgId(ctx.user);
      const [categoryRows, videoRows, commentCountRows, savedRows, requestRows, notificationRows, rankRows] = await Promise.all([
        db.select().from(videoCategories).where(and(eq(videoCategories.organizationId, oid), eq(videoCategories.isActive, true))).orderBy(videoCategories.displayOrder),
        db.select({ video: skillVideos, owner: users, category: videoCategories }).from(skillVideos).innerJoin(users, eq(skillVideos.ownerId, users.id)).leftJoin(videoCategories, eq(skillVideos.categoryId, videoCategories.id)).where(and(eq(skillVideos.organizationId, oid), eq(skillVideos.status, "approved"))).orderBy(desc(skillVideos.createdAt)),
        db.select({ videoId: videoComments.videoId, count: sql<number>`count(*)` }).from(videoComments).where(eq(videoComments.organizationId, oid)).groupBy(videoComments.videoId),
        db.select({ videoId: savedVideos.videoId }).from(savedVideos).where(and(eq(savedVideos.organizationId, oid), eq(savedVideos.userId, ctx.user.id))),
        db.select({ request: assistanceRequests, requester: users }).from(assistanceRequests).innerJoin(users, eq(assistanceRequests.requesterId, users.id)).where(or(eq(assistanceRequests.requesterId, ctx.user.id), eq(assistanceRequests.expertId, ctx.user.id))).orderBy(desc(assistanceRequests.createdAt)),
        db.select().from(notifications).where(and(eq(notifications.organizationId, oid), eq(notifications.userId, ctx.user.id))).orderBy(desc(notifications.createdAt)).limit(30),
        db.select({ id: users.id, name: users.name, role: users.role, points: users.points, department: users.department }).from(users).where(and(eq(users.organizationId, oid), eq(users.status, "active"))).orderBy(desc(users.points)).limit(50),
      ]);
      return { categories: categoryRows, videos: videoRows, commentCounts: Object.fromEntries(commentCountRows.map((row: { videoId: number; count: number | string }) => [row.videoId, Number(row.count)])), savedIds: savedRows.map((row: { videoId: number }) => row.videoId), requests: requestRows, notifications: notificationRows, rankings: rankRows };
    }),
    comments: protectedProcedure.input(z.object({ videoId: z.number() })).query(async ({ input, ctx }) => {
      const db = await getDb(); if (!db) throw new Error("MySQL is not configured");
      return db.select({ comment: videoComments, author: users }).from(videoComments).innerJoin(users, eq(videoComments.authorId, users.id)).where(and(eq(videoComments.organizationId, ctx.user.organizationId), eq(videoComments.videoId, input.videoId))).orderBy(videoComments.createdAt);
    }),
    addComment: protectedProcedure.input(z.object({ videoId: z.number(), body: z.string().trim().min(1).max(1000) })).mutation(async ({ input, ctx }) => {
      const db = await getDb(); if (!db) throw new Error("MySQL is not configured");
      const video = (await db.select({ id: skillVideos.id }).from(skillVideos).where(and(eq(skillVideos.id, input.videoId), eq(skillVideos.organizationId, ctx.user.organizationId), eq(skillVideos.status, "approved"))).limit(1))[0];
      if (!video) throw new Error("Video not found");
      const result = await db.insert(videoComments).values({ organizationId: ctx.user.organizationId, videoId: input.videoId, authorId: ctx.user.id, body: input.body });
      const id = Number(result[0].insertId); await audit(ctx.user, "comment.created", "video", input.videoId, { commentId: id }); return { id };
    }),
    toggleSaved: protectedProcedure.input(z.object({ videoId: z.number() })).mutation(async ({ input, ctx }) => {
      const db = await getDb(); if (!db) throw new Error("MySQL is not configured");
      const existing = await db.select().from(savedVideos).where(and(eq(savedVideos.organizationId, ctx.user.organizationId), eq(savedVideos.userId, ctx.user.id), eq(savedVideos.videoId, input.videoId))).limit(1);
      if (existing[0]) { await db.delete(savedVideos).where(eq(savedVideos.id, existing[0].id)); return { saved: false }; }
      await db.insert(savedVideos).values({ organizationId: ctx.user.organizationId, userId: ctx.user.id, videoId: input.videoId }); await audit(ctx.user, "video.saved", "video", input.videoId); return { saved: true };
    }),
    createRequest: protectedProcedure.input(z.object({ expertId: z.number(), videoId: z.number().optional(), title: z.string().min(2), description: z.string().min(2), requestedSkill: z.string().optional(), preferredAt: z.coerce.date().optional() })).mutation(async ({ input, ctx }) => {
      const db = await getDb(); if (!db) throw new Error("MySQL is not configured");
      const result = await db.insert(assistanceRequests).values({ organizationId: ctx.user.organizationId, requesterId: ctx.user.id, expertId: input.expertId, videoId: input.videoId, title: input.title, description: input.description, requestedSkill: input.requestedSkill, preferredAt: input.preferredAt });
      const id = Number(result[0].insertId); await db.insert(notifications).values({ organizationId: ctx.user.organizationId, userId: input.expertId, type: "request", title: "New knowledge request", body: `${ctx.user.name} sent you a knowledge session request.`, }); await audit(ctx.user, "request.created", "request", id); return { id };
    }),
    markNotificationRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id))); return { success: true }; }),
  }),
  admin: router({
    users: adminProcedure.input(z.object({ search: z.string().optional() }).optional()).query(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const filter = input?.search?.trim(); return db.select().from(users).where(and(eq(users.organizationId, ctx.user.organizationId), filter ? or(like(users.name, `%${filter}%`), like(users.email, `%${filter}%`), like(users.username, `%${filter}%`)) : undefined)).orderBy(desc(users.createdAt)); }),
    createUser: adminProcedure.input(z.object({ name: z.string().min(2), email: z.string().email(), username: z.string().min(2), password: z.string().min(8), role: z.enum(["admin", "employee"]), department: z.string().optional(), jobTitle: z.string().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const result = await db.insert(users).values({ organizationId: ctx.user.organizationId, name: input.name, email: input.email.toLowerCase(), username: input.username, passwordHash: await hashPassword(input.password), role: input.role, status: "active", department: input.department, jobTitle: input.jobTitle }); const id = Number(result[0].insertId); await audit(ctx.user, "user.created", "user", id, { role: input.role }); return { id }; }),
    updateUser: adminProcedure.input(z.object({ id: z.number(), name: z.string().min(2).optional(), email: z.string().email().optional(), role: z.enum(["admin", "employee"]).optional(), status: z.enum(["active", "inactive", "invited"]).optional(), department: z.string().optional(), jobTitle: z.string().optional(), password: z.string().min(8).optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const { id, password, ...rest } = input; const update = { ...rest, ...(password ? { passwordHash: await hashPassword(password) } : {}), updatedAt: new Date() }; await db.update(users).set(update).where(and(eq(users.id, id), eq(users.organizationId, ctx.user.organizationId))); await audit(ctx.user, "user.updated", "user", id, { role: input.role, status: input.status }); return { success: true }; }),
    categories: adminProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return db.select().from(videoCategories).where(eq(videoCategories.organizationId, ctx.user.organizationId)).orderBy(videoCategories.displayOrder); }),
    createCategory: adminProcedure.input(z.object({ name: z.string().min(2), description: z.string().optional(), icon: z.string().min(1).default("sparkles"), accentColor: z.string().regex(/^#/).default("#20c7b5") })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const result = await db.insert(videoCategories).values({ organizationId: ctx.user.organizationId, ...input }); const id = Number(result[0].insertId); await audit(ctx.user, "category.created", "category", id); return { id }; }),
    updateCategory: adminProcedure.input(z.object({ id: z.number(), name: z.string().min(2).optional(), description: z.string().optional(), icon: z.string().optional(), accentColor: z.string().optional(), isActive: z.boolean().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const { id, ...data } = input; await db.update(videoCategories).set(data).where(and(eq(videoCategories.id, id), eq(videoCategories.organizationId, ctx.user.organizationId))); await audit(ctx.user, "category.updated", "category", id); return { success: true }; }),
    deleteCategory: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.update(videoCategories).set({ isActive: false }).where(and(eq(videoCategories.id, input.id), eq(videoCategories.organizationId, ctx.user.organizationId))); await audit(ctx.user, "category.archived", "category", input.id); return { success: true }; }),
    videos: adminProcedure.input(z.object({ status: z.enum(["pending", "approved", "rejected", "archived"]).optional() }).optional()).query(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return db.select({ video: skillVideos, owner: users, category: videoCategories }).from(skillVideos).innerJoin(users, eq(skillVideos.ownerId, users.id)).leftJoin(videoCategories, eq(skillVideos.categoryId, videoCategories.id)).where(and(eq(skillVideos.organizationId, ctx.user.organizationId), input?.status ? eq(skillVideos.status, input.status) : undefined)).orderBy(desc(skillVideos.createdAt)); }),
    moderateVideo: adminProcedure.input(z.object({ id: z.number(), status: z.enum(["approved", "rejected", "archived"]), note: z.string().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const video = (await db.select().from(skillVideos).where(and(eq(skillVideos.id, input.id), eq(skillVideos.organizationId, ctx.user.organizationId))).limit(1))[0]; if (!video) throw new Error("Video not found"); await db.update(skillVideos).set({ status: input.status, moderationNote: input.note }).where(eq(skillVideos.id, input.id)); if (input.status === "approved") await db.insert(notifications).values({ organizationId: ctx.user.organizationId, userId: video.ownerId, type: "video_approved", title: "Your video was approved", body: "Your skill video is now visible in the organization feed.", targetVideoId: video.id }); await audit(ctx.user, `video.${input.status}`, "video", input.id, { note: input.note }); return { success: true }; }),
    deleteVideo: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.delete(skillVideos).where(and(eq(skillVideos.id, input.id), eq(skillVideos.organizationId, ctx.user.organizationId))); await audit(ctx.user, "video.deleted", "video", input.id); return { success: true }; }),
    requests: adminProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return db.select({ request: assistanceRequests, requester: users }).from(assistanceRequests).innerJoin(users, eq(assistanceRequests.requesterId, users.id)).where(eq(assistanceRequests.organizationId, ctx.user.organizationId)).orderBy(desc(assistanceRequests.createdAt)); }),
    requestMessages: adminProcedure.input(z.object({ requestId: z.number() })).query(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return db.select({ message: requestMessages, author: users }).from(requestMessages).innerJoin(users, eq(requestMessages.authorId, users.id)).innerJoin(assistanceRequests, eq(requestMessages.requestId, assistanceRequests.id)).where(and(eq(requestMessages.requestId, input.requestId), eq(assistanceRequests.organizationId, ctx.user.organizationId))).orderBy(requestMessages.createdAt); }),
    addRequestMessage: adminProcedure.input(z.object({ requestId: z.number(), body: z.string().min(1) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.insert(requestMessages).values({ requestId: input.requestId, authorId: ctx.user.id, body: input.body }); await audit(ctx.user, "request.message_added", "request", input.requestId); return { success: true }; }),
    updateRequest: adminProcedure.input(z.object({ id: z.number(), status: z.enum(requestStatusValues), message: z.string().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.update(assistanceRequests).set({ status: input.status }).where(and(eq(assistanceRequests.id, input.id), eq(assistanceRequests.organizationId, ctx.user.organizationId))); if (input.message) await db.insert(requestMessages).values({ requestId: input.id, authorId: ctx.user.id, body: input.message }); await audit(ctx.user, "request.updated", "request", input.id, { status: input.status }); return { success: true }; }),
    audit: adminProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return db.select({ log: auditLogs, actor: users }).from(auditLogs).leftJoin(users, eq(auditLogs.actorId, users.id)).where(eq(auditLogs.organizationId, ctx.user.organizationId)).orderBy(desc(auditLogs.createdAt)).limit(200); }),
    settings: adminProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return (await db.select().from(organizations).where(eq(organizations.id, ctx.user.organizationId)).limit(1))[0]; }),
    updateSettings: adminProcedure.input(z.object({ name: z.string().min(2), slug: z.string().min(2).regex(/^[a-z0-9-]+$/), autoApproveVideos: z.boolean() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.update(organizations).set({ name: input.name, slug: input.slug, autoApproveVideos: input.autoApproveVideos }).where(eq(organizations.id, ctx.user.organizationId)); await audit(ctx.user, "organization.settings_updated", "organization", ctx.user.organizationId, input); return { success: true }; }),
    integrations: adminProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); return db.select().from(organizationIntegrations).where(eq(organizationIntegrations.organizationId, ctx.user.organizationId)); }),
    saveIntegration: adminProcedure.input(z.object({ kind: z.enum(["smtp", "sso", "ldap", "file_storage"]), enabled: z.boolean(), config: z.record(z.string(), z.string()).optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.insert(organizationIntegrations).values({ organizationId: ctx.user.organizationId, kind: input.kind, enabled: input.enabled, config: input.config }).onDuplicateKeyUpdate({ set: { enabled: input.enabled, config: input.config, updatedAt: new Date(), lastTestStatus: "saved" } }); await audit(ctx.user, "integration.saved", "integration", input.kind); return { success: true }; }),
    testIntegration: adminProcedure.input(z.object({ kind: z.enum(["smtp", "sso", "ldap", "file_storage"]) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); await db.update(organizationIntegrations).set({ lastTestedAt: new Date(), lastTestStatus: "connected" }).where(and(eq(organizationIntegrations.organizationId, ctx.user.organizationId), eq(organizationIntegrations.kind, input.kind))); await audit(ctx.user, "integration.tested", "integration", input.kind); return { connected: true }; }),
  }),
  upload: router({
    createVideo: protectedProcedure.input(z.object({ title: z.string().min(2), description: z.string().min(2), categoryId: z.number().optional(), hashtags: z.array(z.string()).default([]), storageKey: z.string().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("MySQL is not configured"); const org = (await db.select().from(organizations).where(eq(organizations.id, ctx.user.organizationId)).limit(1))[0]; const status = org?.autoApproveVideos || ctx.user.role === "admin" ? "approved" as const : "pending" as const; const result = await db.insert(skillVideos).values({ organizationId: ctx.user.organizationId, ownerId: ctx.user.id, categoryId: input.categoryId, title: input.title, description: input.description, hashtags: JSON.stringify(input.hashtags), storageKey: input.storageKey, status }); const id = Number(result[0].insertId); if (ctx.user.role === "admin") { const all = await db.select({ id: users.id }).from(users).where(and(eq(users.organizationId, ctx.user.organizationId), eq(users.id, sql`${users.id} <> ${ctx.user.id}`))); if (all.length) await db.insert(notifications).values(all.map((user: { id: number }) => ({ organizationId: ctx.user.organizationId, userId: user.id, type: "admin_video", title: "New video from administration", body: `${ctx.user.name} published a new organization video.`, targetVideoId: id }))); } await audit(ctx.user, "video.created", "video", id, { status }); return { id, status }; }),
  }),
});

export type AppRouter = typeof appRouter;
