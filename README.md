# Avenlyra SkillHub

SaaS متعدد المؤسسات مبني على React وExpress وtRPC وDrizzle ORM، مع PostgreSQL كقاعدة البيانات الوحيدة لبيانات SkillHub.

## التشغيل

عيّن `POSTGRES_DATABASE_URL` ثم شغّل `pnpm db:migrate` و`pnpm db:seed`. لا يحتاج المشروع إلى قاعدة PostgreSQL محفوظة لدى المساعد؛ يكفي وضع الرابط عند النشر أو التشغيل. لا تستخدم `DATABASE_URL` لهذا التطبيق.

## الحسابات التجريبية

بعد `pnpm db:seed` تصبح الحسابات التالية حقيقية داخل مؤسسة `demo`:

| الدور | البريد | كلمة المرور |
|---|---|---|
| Admin | `admin@demo.skillhub.local` | `DemoAdmin123!` |
| Employee | `employee@demo.skillhub.local` | `DemoEmployee123!` |
| Mentor / Employee | `mentor@demo.skillhub.local` | `DemoMentor123!` |

غيّر كلمات المرور قبل الاستخدام الإنتاجي.

## الصلاحيات والعزل

- **Admin:** إدارة المؤسسة والمستخدمين، الفيديوهات والمراجعة، التصنيفات، الطلبات، التقارير، النقاط، الإشعارات والتكاملات وسجل التدقيق.
- **Employee:** إدارة الملف، رفع فيديوهاته، مشاهدة المحتوى المعتمد والبحث، المتابعة، طلب جلسات المعرفة، إدارة طلباته، الإنجازات والنقاط والإشعارات الخاصة به.

تُحفظ جلسات Email/Password في `auth_sessions` وتُقرأ من cookie باسم `skillhub_session`. شاشة الدخول لا تعرض SSO أو Microsoft أو أي مزود خارجي؛ Email/Password هو مسار الدخول الوحيد للمستخدم. كل مستخدم وكل كيان تشغيلي مرتبط بـ `organizationId`، ويجب أن تقيد الاستعلامات المستقبلية بالمؤسسة قبل فحص الدور.

## الأوامر

- `pnpm dev`: خادم التطوير.
- `pnpm build` / `pnpm start`: بناء وتشغيل الإنتاج.
- `pnpm check` / `pnpm test`: فحص TypeScript والاختبارات.
- `pnpm db:migrate`: تطبيق migrations PostgreSQL الموجودة.
- `pnpm db:seed`: إنشاء مؤسسة Demo والحسابات والمحتوى الابتدائي.

لا تضع `POSTGRES_DATABASE_URL` أو أي كلمة مرور في Git.
