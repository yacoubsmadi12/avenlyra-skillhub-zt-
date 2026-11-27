# PostgreSQL setup for Avenlyra SkillHub

## Recommended: Neon

1. Open https://neon.tech and create an account.
2. Create a new project, for example `avenlyra-skillhub`.
3. In the project dashboard, open the connection details and copy the PostgreSQL connection string.
4. Keep SSL enabled. A Neon connection string normally looks like:

```text
postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
```

5. Set it as `POSTGRES_DATABASE_URL` in the environment where SkillHub runs.
6. Run:

```bash
pnpm db:migrate
pnpm db:seed
```

The seed creates the `demo` organization and the local accounts `admin / admin123` and `user / user123`.

Neon documentation: https://neon.com/docs/cli/connection-string

## Alternative: Supabase

1. Open https://supabase.com and create a project.
2. In the project dashboard, click **Connect**.
3. Copy a PostgreSQL connection string. For an IPv4-only runtime, use the **Session pooler** connection from the Connect dialog. For a persistent backend with IPv6 or the IPv4 add-on, the direct connection is also suitable.
4. Set it as `POSTGRES_DATABASE_URL` and run the same migration and seed commands above.

Supabase documentation: https://supabase.com/docs/guides/database/connecting-to-postgres

Never commit the connection string to Git. If the password contains reserved URL characters such as `&`, `#`, `?`, or spaces, URL-encode them before using the connection string.
