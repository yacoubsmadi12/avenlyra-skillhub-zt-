ALTER TABLE "users" ADD COLUMN "username" varchar(80);--> statement-breakpoint
CREATE UNIQUE INDEX "users_org_username_idx" ON "users" USING btree ("organization_id","username");