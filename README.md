# Avenlyra SkillHub

SaaS متعدد المؤسسات مبني على React وExpress وtRPC وDrizzle ORM، مع MySQL managed من Manus كقاعدة البيانات الحالية لبيانات SkillHub.

## التشغيل

يستخدم التطبيق `DATABASE_URL` المتوفّر في بيئة Manus. لتجهيز جداول SkillHub وتشغيل بيانات Demo:

```bash
pnpm db:migrate
pnpm db:seed
```

جداول SkillHub معزولة بأسماء تبدأ بـ `skillhub_` ولا تعدّل جدول `users` القديم الخاص بقالب Manus.

## الحسابات التجريبية

بعد `pnpm db:seed` تصبح الحسابات التالية حقيقية داخل مؤسسة `demo`:

| الدور | Username | كلمة المرور |
|---|---|---|
| Admin | `admin` | `admin123` |
| Employee | `user` | `user123` |
| Mentor / Employee | `mentor` | `DemoMentor123!` |

غيّر كلمات المرور قبل الاستخدام الإنتاجي.

## الصلاحيات والعزل

- **Admin:** إدارة المؤسسة والمستخدمين، الفيديوهات والمراجعة، التصنيفات، الطلبات، التقارير، النقاط، الإشعارات والتكاملات وسجل التدقيق.
- **Employee:** إدارة الملف، رفع فيديوهاته، مشاهدة المحتوى المعتمد والبحث، المتابعة، طلب جلسات المعرفة، إدارة طلباته، الإنجازات والنقاط والإشعارات الخاصة به.

تُحفظ جلسات Email/Password في `skillhub_auth_sessions` وتُقرأ من cookie باسم `skillhub_session`. شاشة الدخول تقبل username أو البريد الإلكتروني ولا تعرض SSO أو Microsoft أو أي مزود خارجي. كل مستخدم وكل كيان تشغيلي مرتبط بـ `organization_id`، ويجب أن تقيد الاستعلامات المستقبلية بالمؤسسة قبل فحص الدور.

## الأوامر

- `pnpm dev`: خادم التطوير.
- `pnpm build` / `pnpm start`: بناء وتشغيل الإنتاج.
- `pnpm check` / `pnpm test`: فحص TypeScript والاختبارات.
- `pnpm db:migrate`: إنشاء جداول MySQL الخاصة بـ SkillHub بشكل آمن وقابل لإعادة التشغيل.
- `pnpm db:seed`: إنشاء مؤسسة Demo والحسابات والمحتوى الابتدائي.

لا تضع `DATABASE_URL` أو أي كلمة مرور في Git.
