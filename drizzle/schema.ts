import { boolean, int, json, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const userRoleValues = ["admin", "employee"] as const;
export const userStatusValues = ["active", "inactive", "invited"] as const;
export const videoStatusValues = ["pending", "approved", "rejected", "archived"] as const;
export const requestStatusValues = ["pending", "accepted", "declined", "scheduled", "in_progress", "completed", "cancelled"] as const;

export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  logoUrl: text("logo_url"),
  autoApproveVideos: boolean("auto_approve_videos").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const users = mysqlTable("skillhub_users", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id),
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
  role: mysqlEnum("role", userRoleValues).default("employee").notNull(),
  status: mysqlEnum("status", userStatusValues).default("active").notNull(),
  points: int("points").default(0).notNull(),
  lastSignedIn: timestamp("last_signed_in"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  emailOrgIdx: uniqueIndex("skillhub_users_org_email_idx").on(table.organizationId, table.email),
  usernameOrgIdx: uniqueIndex("skillhub_users_org_username_idx").on(table.organizationId, table.username),
}));

export const authSessions = mysqlTable("skillhub_auth_sessions", {
  id: varchar("id", { length: 96 }).primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const videoCategories = mysqlTable("skillhub_video_categories", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 140 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 64 }).default("sparkles").notNull(),
  accentColor: varchar("accent_color", { length: 32 }).default("#20c7b5").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: int("display_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ orgNameIdx: uniqueIndex("skillhub_categories_org_name_idx").on(table.organizationId, table.name) }));

export const skillVideos = mysqlTable("skillhub_skill_videos", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  ownerId: int("owner_id").notNull().references(() => users.id),
  categoryId: int("category_id").references(() => videoCategories.id),
  title: varchar("title", { length: 220 }).notNull(),
  description: text("description").notNull(),
  hashtags: text("hashtags"),
  storageKey: text("storage_key"),
  videoUrl: text("video_url"),
  thumbnailKey: text("thumbnail_key"),
  status: mysqlEnum("status", videoStatusValues).default("pending").notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  durationSeconds: int("duration_seconds"),
  views: int("views").default(0).notNull(),
  likes: int("likes").default(0).notNull(),
  moderationNote: text("moderation_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const videoComments = mysqlTable("skillhub_video_comments", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  videoId: int("video_id").notNull().references(() => skillVideos.id, { onDelete: "cascade" }),
  authorId: int("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const employeeFollows = mysqlTable("skillhub_employee_follows", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  followerId: int("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followedId: int("followed_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ followIdx: uniqueIndex("skillhub_follows_org_pair_idx").on(table.organizationId, table.followerId, table.followedId) }));

export const assistanceRequests = mysqlTable("skillhub_assistance_requests", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  requesterId: int("requester_id").notNull().references(() => users.id),
  expertId: int("expert_id").notNull().references(() => users.id),
  videoId: int("video_id").references(() => skillVideos.id),
  title: varchar("title", { length: 220 }).notNull(),
  description: text("description").notNull(),
  requestedSkill: varchar("requested_skill", { length: 160 }),
  preferredAt: timestamp("preferred_at"),
  status: mysqlEnum("status", requestStatusValues).default("pending").notNull(),
  rating: int("rating"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const requestMessages = mysqlTable("skillhub_request_messages", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("request_id").notNull().references(() => assistanceRequests.id, { onDelete: "cascade" }),
  authorId: int("author_id").notNull().references(() => users.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = mysqlTable("skillhub_notifications", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 80 }).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  body: text("body").notNull(),
  targetVideoId: int("target_video_id").references(() => skillVideos.id, { onDelete: "set null" }),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const savedVideos = mysqlTable("skillhub_saved_videos", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoId: int("video_id").notNull().references(() => skillVideos.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ saveIdx: uniqueIndex("skillhub_saved_videos_user_video_idx").on(table.userId, table.videoId) }));

export const pointTransactions = mysqlTable("skillhub_point_transactions", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  points: int("points").notNull(),
  activity: varchar("activity", { length: 120 }).notNull(),
  referenceId: varchar("reference_id", { length: 120 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = mysqlTable("skillhub_audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  actorId: int("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 120 }).notNull(),
  entityType: varchar("entity_type", { length: 80 }).notNull(),
  entityId: varchar("entity_id", { length: 120 }),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const organizationIntegrations = mysqlTable("skillhub_organization_integrations", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  kind: varchar("kind", { length: 40 }).notNull(),
  enabled: boolean("enabled").default(false).notNull(),
  config: json("config"),
  lastTestedAt: timestamp("last_tested_at"),
  lastTestStatus: varchar("last_test_status", { length: 40 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({ kindIdx: uniqueIndex("skillhub_integrations_org_kind_idx").on(table.organizationId, table.kind) }));

export type Organization = typeof organizations.$inferSelect;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AuthSession = typeof authSessions.$inferSelect;
export type SkillVideo = typeof skillVideos.$inferSelect;
