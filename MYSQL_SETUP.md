# MySQL setup for Avenlyra SkillHub

في بيئة Manus، قاعدة MySQL managed متاحة تلقائيًا عبر المتغير `DATABASE_URL`.

شغّل:

```bash
pnpm db:migrate
pnpm db:seed
```

تنشئ migration جداول SkillHub المعزولة التي تبدأ بـ `skillhub_`، ولا تلمس جدول `users` القديم الخاص بقالب Manus.

بعد seed:

```text
admin / admin123
user / user123
mentor / DemoMentor123!
```

لا تضع `DATABASE_URL` أو كلمات المرور في Git. عند تشغيل المشروع خارج Manus، وفّر رابط MySQL بصيغة `mysql://...` عبر متغير البيئة نفسه.
