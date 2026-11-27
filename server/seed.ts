import { getDb } from "./db";
import { organizations, users, videoCategories, skillVideos, notifications, pointTransactions } from "../drizzle/schema";
import { hashPassword } from "./auth/local";

async function seed() {
  const db = await getDb();
  if (!db) throw new Error("POSTGRES_DATABASE_URL is required");

  const [organization] = await db.insert(organizations).values({ name: "Avenlyra Demo Organization", slug: "demo" }).onConflictDoUpdate({ target: organizations.slug, set: { name: "Avenlyra Demo Organization", updatedAt: new Date() } }).returning();
  if (!organization) throw new Error("Could not create demo organization");

  const accounts = [
    { username: "admin", email: "admin@demo.skillhub.local", name: "Demo Admin", role: "admin" as const, employeeId: "ADM-001", department: "People & Culture", jobTitle: "Learning Administrator", password: "admin123" },
    { username: "user", email: "user@demo.skillhub.local", name: "Demo Employee", role: "employee" as const, employeeId: "EMP-001", department: "Product", jobTitle: "Product Designer", password: "user123" },
    { username: "mentor", email: "mentor@demo.skillhub.local", name: "Demo Mentor", role: "employee" as const, employeeId: "MNT-001", department: "Engineering", jobTitle: "Senior Engineering Mentor", password: "DemoMentor123!" },
  ];
  const seededUsers: Record<string, typeof users.$inferSelect> = {};
  for (const account of accounts) {
    const [user] = await db.insert(users).values({ organizationId: organization.id, username: account.username, email: account.email, name: account.name, role: account.role, employeeId: account.employeeId, department: account.department, jobTitle: account.jobTitle, passwordHash: await hashPassword(account.password), status: "active" }).onConflictDoUpdate({ target: [users.organizationId, users.email], set: { username: account.username, name: account.name, role: account.role, passwordHash: await hashPassword(account.password), status: "active", updatedAt: new Date() } }).returning();
    if (user) seededUsers[account.email] = user;
  }

  const categoryRows = [
    { name: "Leadership", description: "Practical leadership skills", icon: "crown", accentColor: "#f59e0b", displayOrder: 1 },
    { name: "Product & Design", description: "Build better products", icon: "palette", accentColor: "#8b5cf6", displayOrder: 2 },
    { name: "Engineering", description: "Technical craft and collaboration", icon: "code-2", accentColor: "#20c7b5", displayOrder: 3 },
  ];
  const categories = [];
  for (const category of categoryRows) {
    const [row] = await db.insert(videoCategories).values({ organizationId: organization.id, ...category }).onConflictDoNothing().returning();
    if (row) categories.push(row);
  }
  const fallbackCategory = categories[0];
  const mentor = seededUsers["mentor@demo.skillhub.local"];
  const employee = seededUsers["user@demo.skillhub.local"];
  if (mentor && fallbackCategory) {
    await db.insert(skillVideos).values([
      { organizationId: organization.id, ownerId: mentor.id, categoryId: fallbackCategory.id, title: "Giving Feedback That Moves Work Forward", description: "A concise framework for clear, kind, actionable feedback.", status: "approved", isFeatured: true, durationSeconds: 420 },
      { organizationId: organization.id, ownerId: mentor.id, categoryId: fallbackCategory.id, title: "How to Run a Useful Knowledge Session", description: "Prepare, facilitate, and follow up on internal learning sessions.", status: "approved", durationSeconds: 510 },
    ]).onConflictDoNothing();
  }
  if (employee) {
    await db.insert(notifications).values({ organizationId: organization.id, userId: employee.id, type: "welcome", title: "Welcome to SkillHub", body: "Explore the learning feed and complete your first skill path." });
    await db.insert(pointTransactions).values({ organizationId: organization.id, userId: employee.id, points: 50, activity: "welcome_bonus" });
  }
  console.log("Seed complete for organization: demo");
  console.log("Admin: admin / admin123");
  console.log("Employee: user / user123");
  console.log("Mentor: mentor@demo.skillhub.local / DemoMentor123!");
}

seed().catch(error => { console.error(error); process.exitCode = 1; });
