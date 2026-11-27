import { COOKIE_NAME, LOCAL_SESSION_COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { createPasswordSession } from "./auth/local";
import { deleteLocalSession, isPostgresConfigured } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const demoAccounts = [
  { role: "admin" as const, username: "admin", name: "Demo Admin", email: "admin@demo.skillhub.local", password: "admin123", organizationSlug: "demo" },
  { role: "employee" as const, username: "user", name: "Demo Employee", email: "user@demo.skillhub.local", password: "user123", organizationSlug: "demo" },
  { role: "employee" as const, username: "mentor", name: "Demo Mentor", email: "mentor@demo.skillhub.local", password: "DemoMentor123!", organizationSlug: "demo" },
];

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    demoAccounts: publicProcedure.query(() => demoAccounts.map(({ password: _password, ...account }) => account)),
    localLogin: publicProcedure
      .input(z.object({ email: z.string().min(1), password: z.string().min(1), organizationSlug: z.string().min(1).default("demo") }))
      .mutation(async ({ input, ctx }) => {
        if (!isPostgresConfigured()) {
          return { success: false as const, error: "PostgreSQL is not configured. Set POSTGRES_DATABASE_URL, run pnpm db:migrate, then run pnpm db:seed." };
        }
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
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true as const };
    }),
  }),
});

export type AppRouter = typeof appRouter;
