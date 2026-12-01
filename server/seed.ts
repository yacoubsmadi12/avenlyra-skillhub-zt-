import { and, eq, sql } from "drizzle-orm";
import { closeDb, getDb } from "./db";
import { organizations, users, videoCategories, skillVideos, videoComments, notifications, pointTransactions } from "../drizzle/schema";
import { hashPassword } from "./auth/local";

async function seed() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is required");

  await db.insert(organizations).values({ name: "Avenlyra Demo Organization", slug: "demo", autoApproveVideos: false }).onDuplicateKeyUpdate({ set: { name: "Avenlyra Demo Organization", updatedAt: new Date() } });
  const organization = (await db.select().from(organizations).where(eq(organizations.slug, "demo")).limit(1))[0];
  if (!organization) throw new Error("Could not create demo organization");

  const accounts = [
    { username: "admin", email: "admin@demo.skillhub.local", name: "Demo Admin", role: "admin" as const, employeeId: "ADM-001", department: "People & Culture", jobTitle: "Learning Administrator", password: "admin123" },
    { username: "user", email: "user@demo.skillhub.local", name: "Demo Employee", role: "employee" as const, employeeId: "EMP-001", department: "Product", jobTitle: "Product Designer", password: "user123" },
    { username: "mentor", email: "mentor@demo.skillhub.local", name: "Demo Mentor", role: "employee" as const, employeeId: "MNT-001", department: "Engineering", jobTitle: "Senior Engineering Mentor", password: "DemoMentor123!" },
  ];
  const seededUsers: Record<string, typeof users.$inferSelect> = {};
  for (const account of accounts) {
    await db.insert(users).values({ organizationId: organization.id, username: account.username, email: account.email, name: account.name, role: account.role, employeeId: account.employeeId, department: account.department, jobTitle: account.jobTitle, passwordHash: await hashPassword(account.password), status: "active" }).onDuplicateKeyUpdate({ set: { username: account.username, name: account.name, role: account.role, passwordHash: await hashPassword(account.password), status: "active", updatedAt: new Date() } });
    const user = (await db.select().from(users).where(and(eq(users.organizationId, organization.id), eq(users.email, account.email))).limit(1))[0];
    if (user) seededUsers[account.email] = user;
  }

  const categoryRows = [
    { name: "Leadership", description: "Practical leadership skills", icon: "crown", accentColor: "#f59e0b", displayOrder: 1 },
    { name: "Product & Design", description: "Build better products", icon: "palette", accentColor: "#8b5cf6", displayOrder: 2 },
    { name: "Engineering", description: "Technical craft and collaboration", icon: "code-2", accentColor: "#20c7b5", displayOrder: 3 },
    { name: "Data & Analytics", description: "Turn data into decisions", icon: "chart-no-axes-combined", accentColor: "#df7f98", displayOrder: 4 },
    { name: "People & Culture", description: "Build a healthier team", icon: "users", accentColor: "#0ea5a4", displayOrder: 5 },
  ];
  const categories: Record<string, typeof videoCategories.$inferSelect> = {};
  for (const category of categoryRows) {
    await db.insert(videoCategories).values({ organizationId: organization.id, ...category }).onDuplicateKeyUpdate({ set: { description: category.description, icon: category.icon, accentColor: category.accentColor, displayOrder: category.displayOrder, isActive: true } });
    const row = (await db.select().from(videoCategories).where(and(eq(videoCategories.organizationId, organization.id), eq(videoCategories.name, category.name))).limit(1))[0];
    if (row) categories[category.name] = row;
  }

  const mentor = seededUsers["mentor@demo.skillhub.local"];
  const employee = seededUsers["user@demo.skillhub.local"];
  const admin = seededUsers["admin@demo.skillhub.local"];
  const videos = [
    { owner: mentor, category: "Engineering", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", title: "Build a resilient API gateway", description: "A practical walkthrough of rate limiting, retries, and observability patterns we use in production.", hashtags: ["APIs", "Reliability", "AWS"], durationSeconds: 522, isFeatured: true },
    { owner: mentor, category: "Leadership", videoUrl: "https://media.w3.org/2010/05/sintel/trailer.mp4", title: "The 10-minute incident debrief", description: "A lightweight format for learning after incidents while the context is still fresh.", hashtags: ["SRE", "Learning", "Ops"], durationSeconds: 371, isFeatured: false },
    { owner: employee, category: "Product & Design", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", title: "Design reviews that move work forward", description: "Four prompts for turning feedback into a shared decision instead of another round of comments.", hashtags: ["Design", "Feedback", "Teams"], durationSeconds: 318, isFeatured: true },
    { owner: employee, category: "Data & Analytics", videoUrl: "https://media.w3.org/2010/05/sintel/trailer.mp4", title: "SQL patterns for cleaner reporting", description: "Window functions, CTEs, and small habits that keep analytics queries readable.", hashtags: ["SQL", "Analytics", "Data"], durationSeconds: 546, isFeatured: false },
    { owner: mentor, category: "People & Culture", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", title: "A better first week for new joiners", description: "Small, repeatable rituals that help a new teammate build context and confidence faster.", hashtags: ["Culture", "People", "Onboarding"], durationSeconds: 277, isFeatured: false },
    { owner: mentor, category: "Engineering", videoUrl: "https://media.w3.org/2010/05/sintel/trailer.mp4", title: "Practical threat modeling", description: "A quick way to spot the highest-impact risks before a feature reaches implementation.", hashtags: ["Security", "Risk", "Architecture"], durationSeconds: 445, isFeatured: false },
  ];
  for (const video of videos) {
    if (!video.owner || !categories[video.category]) continue;
    const existing = (await db.select().from(skillVideos).where(and(eq(skillVideos.organizationId, organization.id), eq(skillVideos.title, video.title))).limit(1))[0];
    if (!existing) await db.insert(skillVideos).values({ organizationId: organization.id, ownerId: video.owner.id, categoryId: categories[video.category].id, title: video.title, description: video.description, hashtags: JSON.stringify(video.hashtags), videoUrl: video.videoUrl, status: "approved", isFeatured: video.isFeatured, durationSeconds: video.durationSeconds, views: Math.floor(Math.random() * 1200) + 180, likes: Math.floor(Math.random() * 90) + 12 });
    else if (existing.videoUrl !== video.videoUrl) await db.update(skillVideos).set({ videoUrl: video.videoUrl }).where(eq(skillVideos.id, existing.id));
  }
  await db.update(skillVideos).set({ videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" }).where(and(eq(skillVideos.organizationId, organization.id), sql`${skillVideos.videoUrl} IS NULL`));

  const commentSeeds = [
    { title: "Build a resilient API gateway", author: employee, body: "The retry and observability checklist is especially useful. I am adding it to our next platform review." },
    { title: "Design reviews that move work forward", author: mentor, body: "The decision prompts make it much easier to keep feedback focused and actionable." },
    { title: "The 10-minute incident debrief", author: employee, body: "This is a great lightweight format for keeping learning blameless and practical." },
  ];
  for (const seedComment of commentSeeds) {
    const video = (await db.select().from(skillVideos).where(and(eq(skillVideos.organizationId, organization.id), eq(skillVideos.title, seedComment.title))).limit(1))[0];
    if (!video || !seedComment.author) continue;
    const existingComment = (await db.select().from(videoComments).where(and(eq(videoComments.videoId, video.id), eq(videoComments.authorId, seedComment.author.id), eq(videoComments.body, seedComment.body))).limit(1))[0];
    if (!existingComment) await db.insert(videoComments).values({ organizationId: organization.id, videoId: video.id, authorId: seedComment.author.id, body: seedComment.body });
  }
  if (employee) {
    const welcome = (await db.select().from(notifications).where(and(eq(notifications.userId, employee.id), eq(notifications.type, "welcome"))).limit(1))[0];
    if (!welcome) await db.insert(notifications).values({ organizationId: organization.id, userId: employee.id, type: "welcome", title: "Welcome to SkillHub", body: "Explore the learning feed and complete your first skill path." });
    const bonus = (await db.select().from(pointTransactions).where(and(eq(pointTransactions.userId, employee.id), eq(pointTransactions.activity, "welcome_bonus"))).limit(1))[0];
    if (!bonus) await db.insert(pointTransactions).values({ organizationId: organization.id, userId: employee.id, points: 50, activity: "welcome_bonus" });
  }
  if (admin) {
    const integrationKinds = ["smtp", "sso", "ldap", "file_storage"] as const;
    for (const kind of integrationKinds) await db.execute(`INSERT INTO skillhub_organization_integrations (organization_id, kind, enabled, last_test_status) VALUES (${organization.id}, '${kind}', false, 'not_configured') ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP`);
  }
  console.log("Seed complete with real SkillHub data for organization: demo");
  console.log("Admin: admin / admin123");
  console.log("Employee: user / user123");
  console.log("Mentor: mentor / DemoMentor123!");
}

seed().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => closeDb());
