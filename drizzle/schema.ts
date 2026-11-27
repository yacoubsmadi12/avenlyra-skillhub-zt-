import { boolean, integer, pgEnum, pgTable, serial, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["admin", "employee"]);
export const userStatusEnum = pgEnum("user_status", ["active", "inactive", "invited"]);
export const videoStatusEnum = pgEnum("video_status", ["pending", "approved", "rejected", "archived"]);
export const requestStatusEnum = pgEnum("request_status", ["pending", "accepted", "declined", "scheduled", "in_progress", "completed", "cancelled"]);

export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  logoUrl: text("logo_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  openId: varchar("open_id", { length: 128 }).unique(),
  username: varchar("username", { length: 80 }),
  email: varchar("email", { length: 320 }).notNull(),
  passwordHash: text("password_hash"),
  name: varchar("name", { length: 180 }).notNull(),
  employeeId: varchar("employee_id", { length: 80 }),
  department: varchar("department", { length: 140 }),
  jobTitle: varchar("job_title", { length: 180 }),
  location: varchar("location", { length: 140 }),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  role: userRoleEnum("role").default("employee").notNull(),
  status: userStatusEnum("status").default("active").notNull(),
  points: integer("points").default(0).notNull(),
  lastSignedIn: timestamp("last_signed_in", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, table => ({
  emailOrgIdx: uniqueIndex("users_org_email_idx").on(table.organizationId, table.email),
  usernameOrgIdx: uniqueIndex("users_org_username_idx").on(table.organizationId, table.username),
}));

export const authSessions = pgTable("auth_sessions", {
  id: varchar("id", { length: 96 }).primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const videoCategories = pgTable("video_categories", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 140 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 64 }).default("sparkles").notNull(),
  accentColor: varchar("accent_color", { length: 32 }).default("#20c7b5").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, table => ({ orgNameIdx: uniqueIndex("categories_org_name_idx").on(table.organizationId, table.name) }));

export const skillVideos = pgTable("skill_videos", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  categoryId: integer("category_id").references(() => videoCategories.id),
  title: varchar("title", { length: 220 }).notNull(),
  description: text("description").notNull(),
  storageKey: text("storage_key"),
  thumbnailKey: text("thumbnail_key"),
  status: videoStatusEnum("status").default("pending").notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  durationSeconds: integer("duration_seconds"),
  views: integer("views").default(0).notNull(),
  likes: integer("likes").default(0).notNull(),
  moderationNote: text("moderation_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const employeeFollows = pgTable("employee_follows", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  followerId: integer("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followedId: integer("followed_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, table => ({ followIdx: uniqueIndex("follows_org_pair_idx").on(table.organizationId, table.followerId, table.followedId) }));

export const assistanceRequests = pgTable("assistance_requests", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  requesterId: integer("requester_id").notNull().references(() => users.id),
  expertId: integer("expert_id").notNull().references(() => users.id),
  videoId: integer("video_id").references(() => skillVideos.id),
  title: varchar("title", { length: 220 }).notNull(),
  description: text("description").notNull(),
  requestedSkill: varchar("requested_skill", { length: 160 }),
  preferredAt: timestamp("preferred_at", { withTimezone: true }),
  status: requestStatusEnum("status").default("pending").notNull(),
  rating: integer("rating"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 80 }).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  body: text("body").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pointTransactions = pgTable("point_transactions", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  points: integer("points").notNull(),
  activity: varchar("activity", { length: 120 }).notNull(),
  referenceId: varchar("reference_id", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Organization = typeof organizations.$inferSelect;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AuthSession = typeof authSessions.$inferSelect;
export type SkillVideo = typeof skillVideos.$inferSelect;
