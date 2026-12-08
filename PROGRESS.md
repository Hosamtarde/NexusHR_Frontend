# NexusHR Frontend — الحالة

## الوضع الآن (آخر تحديث: 2026-12-08)
- ✅ خلص: مرحلة 0 كاملة (0.0 project-setup، 0.1 avatar-helper، 0.2 ui-kit، 0.3 core-api-auth، 0.4 app-shell، 0.5 shared-components)، و1.1 auth-login، وchore/password-input، و1.2 account، و1.3 notifications، و2.1 requests
- 🔄 حسام: —
- 🔄 بهاء: —
- ⏭️ التالي: بهاء 2.2 leave، حسام 1.4 employees و1.5 departments

## الجدول

الحالة: ⬜ لم يبدأ · 🔄 شغال عليه · 👀 PR مفتوح · ✅ مدموج على main
كل برانش بيحدّث هذا الملف بنفس الـ PR تبعه، وكل كوميت بيبدأ أو بيخلّص برانش بيحدّث كتلة "الوضع الآن".

- المنفّذ الافتراضي لأي برانش بهاء. حسام بياخد أي برانش بعد ما يعلن بالديسكورد ويحط 🔄 باسمه هون.
- حسام وحده بيرفع على `main` دغري (bypass)، والباقي PR.

| # | البرانش | المنفّذ | الحالة | التاريخ | دمج الباك |
|---|---|---|---|---|---|
| 0.0 | chore/project-setup | حسام | ✅ | 2026-11-27 | — |
| 0.1 | chore/avatar-helper | بهاء | ✅ | 2026-11-29 | — |
| 0.2 | feat/ui-kit | بهاء | ✅ | 2026-12-01 | — |
| 0.3 | feat/core-api-auth | حسام | ✅ | 2026-11-27 | ⬜ |
| 0.4 | feat/app-shell | حسام | ✅ | 2026-12-01 | — |
| 0.5 | feat/shared-components | حسام | ✅ | 2026-12-01 | ⬜ |
| 1.1 | feat/auth-login | بهاء | ✅ | 2026-12-06 | ⬜ |
| 1.2 | feat/account | بهاء | ✅ | 2026-12-07 | ⬜ |
| 1.3 | feat/notifications | بهاء | ✅ | 2026-12-07 | ⬜ |
| 1.4 | feat/employees | حسام | ⬜ | | ⬜ |
| 1.5 | feat/departments | حسام | ⬜ | | ⬜ |
| 2.1 | feat/requests | بهاء | ✅ | 2026-12-08 | ⬜ |
| 2.2 | feat/leave | بهاء | ⬜ | | ⬜ |
| 2.3 | feat/admin | بهاء | ⬜ | | ⬜ |
| 2.4 | feat/org-chart | حسام | ⬜ | | ⬜ |
| 2.5 | feat/attendance | حسام | ⬜ | | ⬜ |
| 2.6 | feat/tasks | حسام | ⬜ | | ⬜ |
| 3.1 | feat/recruitment | بهاء | ⬜ | | ⬜ |
| 3.2 | feat/performance | بهاء | ⬜ | | ⬜ |
| 3.3 | feat/payroll | حسام | ⬜ | | ⬜ |
| 3.4 | feat/reports | حسام | ⬜ | | ⬜ |
| 4.1 | feat/dashboard | بهاء | ⬜ | | ⬜ |
| 4.2 | feat/messages | بهاء | ⬜ | | ⬜ (يحتاج Rocket.Chat) |
| 4.3 | feat/landing | حسام | ⬜ | | — |
| 4.4 | feat/nexa-bot | بهاء | ⬜ | | لا يوجد باك |
| 4.5 | feat/skills | حسام | ⬜ | | لا يوجد باك |
| 4.6 | feat/smart-assign | حسام | ⬜ | | لا يوجد باك |

## ملاحظات للثاني
سطر لكل ملاحظة: التاريخ — البرانش — الملاحظة.

- 2026-11-27 — chore/project-setup — كل ميزة بتتسجّل من `index.ts` تبعها بس (routes, access, nav, dictionary, planned) والـ mocks من `mocks.ts`، بدون لمس ملفات مشتركة. التفاصيل بقسم "بنية المشروع" بـ CLAUDE.md.
- 2026-11-27 — chore/project-setup — `openapi.json` ما فيه أشكال الردود (DTOs الطلبات بس)، فـ `gen:types` بيعطي أنواع الطلبات بس. أنواع الردود بتنكتب بالميزة من `API_MAP.md`.
- 2026-11-27 — chore/project-setup — MSW نسخة 3: `onUnhandledRequest` صار اسمه `onUnhandledFrame`. `gen:types` بيشغّل `openapi-typescript` عبر npx لأنه بيحتاج TypeScript 5 والمشروع على 7.
- 2026-11-27 — chore/project-setup — `components/ui` فاضي لـ `feat/ui-kit`. الصفحة المؤقتة و404 بـ `src/app/SetupPages.tsx` بيتبدّلوا بـ `feat/core-api-auth`.
- 2026-11-27 — feat/core-api-auth — كل شي من `@/app/auth`: `useAuth()` (status, user, role, chat, login, logout, can) و`RequireAuth` و`RoleGuard` (بدون props بيقرأ `access` من الـ registry، أو `roles={[...]}`) و`RedirectIfAuthenticated`. صفحات 403/404/500 بـ `@/app/ErrorPages`، ومسار `/403` موجود.
- 2026-11-27 — feat/core-api-auth — الأنواع بـ `@/types/auth` و`@/types/users`. `Role` فيه `applicant`، و`AppRole` للأدوار الثلاثة. `canAccess` بيرفض أي دور مش من الثلاثة، فـ applicant أو دور غريب بيشوف 403 مع زر تسجيل خروج بدل ما ينهار.
- 2026-11-27 — feat/core-api-auth — `chat` من login وrefresh هو `{ user_id: string, auth_token: string } | null` (`user_id` نص من Rocket.Chat، مش رقم)، محفوظ بالجلسة ومتاح بـ `useAuth().chat` أو `getChatSession()` من `@/lib/session`.
- 2026-11-27 — feat/core-api-auth — refresh عند 401: محاولة وحدة لكل طلب، وكل الـ 401 المتزامنة بتستنى refresh واحد، لأن الباك بيدوّر الـ refresh token وإعادة استخدامه بتلغي كل الجلسات. لو فشل الـ refresh بتنمسح الجلسة وبيتحوّل لـ `/login`.
- 2026-11-27 — feat/core-api-auth — حسابات الـ Mock (`src/mocks/accounts.ts`): `admin@hrms.com`/`admin123` و`manager@hrms.com`/`manager123` و`employee@hrms.com`/`employee123`، و`applicant@hrms.com`/`applicant123` لتجربة الحماية بس. الـ admin والـ employee نفس seed الباك، والـ manager مش موجود بالباك.
- 2026-11-27 — feat/core-api-auth — لبهاء (`feat/auth-login`): سجّل `/login` بـ `publicRoutes` ولفّه بـ `RedirectIfAuthenticated`، وصفحة الدخول المؤقتة (`src/app/auth/LoginFallback.tsx`) بتختفي لحالها. بعد الدخول ارجع لـ `location.state.from`. الـ mock بيرجّع رسائل الباك نفسها (400 مصفوفة، 401، 429 بعد 5 محاولات بالدقيقة).
- 2026-11-27 — feat/core-api-auth — لـ mocks الميزات: `authenticate(request, roles?)` من `@/mocks/session` بيرجّع الحساب أو رد 401/403 جاهز بنفس رسائل الباك (`Unauthorized`، `Forbidden resource`).
- 2026-11-27 — feat/core-api-auth — لبهاء (`feat/app-shell`): التطبيق محمي بـ `RequireAuth` ثم `RoleGuard` بـ `src/app/router.tsx`. الـ AppShell بينحط مكان `<RoleGuard />` (أو حوله) بنفس الملف.
- 2026-11-29 — chore/avatar-helper — أضفت `src/lib/avatar.ts` (`getDefaultAvatar` و`DefaultAvatar`، نسخة من الـ prototype) لأن `Avatar` بـ `feat/ui-kit` بيعتمد عليه. متاح لـ PersonCell بـ `feat/shared-components`.
- 2026-12-01 — feat/ui-kit — كل مكوّنات ui من `@/components/ui` (مثلاً `import { Button, DataTable, EmptyState } from '@/components/ui'`):
  - أزرار: `Button` `ButtonLink` `IconButton` `Spinner`
  - نماذج: `Field` `Input` `Textarea` `Select` `Checkbox` `Switch` `Segmented` `SuggestInput` `SearchInput` `FilterBar` `FileDrop`
  - عرض: `Badge` `StatusBadge` `Panel` `DescriptionList` `Avatar` `Progress` `MetricStrip` `Timeline` `Shortcut` `Notice` `InfoTip` `Tabs`
  - قوائم: `DataTable` (+ `Column` `SortState` `rowPlain` `rowSelected`) و`Pagination`
  - حالات: `Skeleton` `SkeletonRows` `SkeletonBlock` `EmptyState` `ErrorState` و`LoadStatus` (`'loading' | 'error' | 'ready'`)
  - طبقات: `Modal` `ConfirmDialog` `Drawer` `Popover` `MenuItem` `MenuDivider` `Floating` و`useToast` (الـ `ToastProvider` بينركّب بالـ AppShell)
- 2026-12-01 — feat/ui-kit — مساعدات جديدة بـ `@/lib`: `tones` (`Tone` `Label` `toneDot`)، `format` (`formatDate` `formatNumber` `formatMoney` `formatRelative` `fullName`...)، `count` (`countOf('employee', n)` للعدّ بالعربي والإنجليزي). `Misc.tsx` من الـ prototype انقسم لملف لكل مكوّن، و`PageHeader` بينضاف مع `feat/app-shell` لأنه بيعتمد على الـ nav.- 2026-12-01 — feat/app-shell — الـ shell بـ `src/components/layout` (`AppShell` `Sidebar` `Topbar` `CommandPalette` `AccountMenu` `SectionTabs` `PageHeader` `Logo` `LanguageSwitch` `TileButton`)، والاستيراد من `@/components/layout`. كل صفحة داخل التطبيق بتبدأ بـ `<PageHeader title=... actions=... />` (بيحط الـ SectionTabs تحته لحاله).
- 2026-12-01 — feat/app-shell — الـ router: `RequireAuth` ← `AppShell` ← `RoleGuard` ← مسارات الميزات. الـ 403 والـ 404 (`*`) وأخطاء الـ render بيطلعوا جوّا الـ shell. `applicant` أو أي دور غريب بيشوف 403 كاملة بدون shell. `ToastProvider` صار بـ `App.tsx` فـ `useToast` شغّال بكل مكان حتى صفحة الدخول.
- 2026-12-01 — feat/app-shell — السايدبار والتابات ولوحة الأوامر كلها من `nav` بـ `index.ts` الميزة، ومفلترة بـ `roles` و`access`. حقول `NavItem`: `id` `label` (مفتاح ترجمة) `to` `icon` `group` (`general` `work` `communication` `insights` `admin`) `order` `paths` (مسارات إضافية بتفعّل العنصر) `tabs` `roles` `parent` (بادئة بالـ breadcrumb لعنصر بدون تابات) `sidebar: false` (للصفحات اللي بدها breadcrumb وما إلها مكان بالسايدبار، مثل `/account/*` و`/notifications`) `useBadge` (hook بيرجّع رقم، للطلبات والرسائل). لو الشكل بيختلف حسب الدور سجّل أكثر من عنصر بـ `roles` مختلفة (شوف `reference/ui-prototype/src/app/nav.ts`).
- 2026-12-01 — feat/app-shell — `commands` بـ `index.ts` الميزة بتنضاف لقسم الإجراءات بلوحة الأوامر (Ctrl K)، و`topbar: [Component]` بيحط مكوّن بالشريط العلوي (جرس `feat/notifications` بيتسجّل هيك). عنصر "لوحة التحكم" (`/`) موجود بالـ shell، فـ `feat/dashboard` ما بيسجّل nav.
- 2026-12-01 — feat/app-shell — لبهاء (`feat/auth-login`): بـ `src/features/auth-login/index.ts` حط `publicRoutes: [{ path: '/login', Component: LoginRoute }]` (الـ `index.ts` ملف `.ts` فاستعمل `Component` مش `element`)، و`LoginRoute` بـ `pages/` بيلف الصفحة بـ `RedirectIfAuthenticated` من `@/app/auth`. أول ما يتسجّل `/login` المسار المؤقت بيختفي لحاله من `router.tsx`، وما في داعي تلمس ولا ملف مشترك. الصفحة بتستبدل `src/app/auth/LoginFallback.tsx`: نموذج الإيميل والباسورد بـ `useAuth().login`، عرض `toApiError(error).messages`، الرجوع لـ `location.state.from`، زر اللغة، وقائمة `demoAccounts` من `@/mocks/accounts` (اعرضها بس لما `env.useMock`). التصميم: `AuthLayout` كرت بالنص (شوف UI_GUIDE "Entrance screens (current)")، واستعمل `Field` `Input` `Button` `Notice` من `@/components/ui`. صفحة الدخول برّا الـ shell، والـ `Logo` و`LanguageSwitch` من `@/components/layout`. حذف `LoginFallback.tsx` بعدين بـ chore لحاله.
- 2026-12-01 — feat/shared-components — كله من `@/components/shared`: `useList` `usePagedList` `statusOf` `ListPanel` `RowActions` `PersonCell` `PersonAvatar` `PersonStack` `PersonHover` `HeroBanner` `StatCard` `DetailHero` `DetailGrid` `RichTimeline` `ActionBar` `BackLink` `WorkdayRibbon` `useEmployeeCard`.
- 2026-12-01 — feat/shared-components — القوائم: `useList({ query, search, filters, sorters, limit })` لما القائمة كلها محمّلة (`query` نتيجة `useQuery` بترجع `T[]`)، و`usePagedList({ queryKey, fetchPage: ({ page, limit }) => api.list({ page, limit }), ... })` للقوائم المرقّمة من الباك (`Paginated<T>`). البحث والفلاتر والترتيب بـ `usePagedList` بتشتغل على الصفحة المحمّلة بس (حسب `API_MAP.md`، الباك ما فيه search). الاثنين بيرجّعوا نفس الشكل فبينحطّوا بـ `<ListPanel list={list} columns rowKey rowHref empty caption noun />` اللي بيعرض loading وerror وempty والـ pagination لحاله.
- 2026-12-01 — feat/shared-components — الأشخاص: `PersonCell` صار بياخد `userId` و`name` و`src` و`subtitle` من بيانات الصف (ما في store محلي متل الـ prototype)، و`PersonStack` بياخد `people: { userId, name, src? }[]`. البطاقة بتنجاب بس لما تنفتح من `GET /employees/:id/card` (`useEmployeeCard`)، و404 بيعرض "لا تتوفر بيانات". أزرار البطاقة (الملف الكامل `/employees/:id`، سجل الحضور `/attendance/employee/:id`، الهيكل `/org-chart/:id`) بتنفلتر بـ `canAccess`، فلازم `feat/employees` يسجّل `['/employees/:id', ['hr_admin']]` و`feat/attendance` يسجّل `['/attendance/employee/:id', ['hr_admin', 'manager']]`، وإلا بتبين للكل.
- 2026-12-01 — feat/shared-components — `todayStatus` بالبطاقة مكتوب `AttendanceStatus | null` (`present` `late` `absent` `on_leave`)، والـ 404 رسالته `Employee with ID {id} not found`. الاثنين تخمين من `API_MAP.md` ولازم يتأكدوا وقت دمج الباك.
- 2026-12-01 — feat/shared-components — بيانات mock مشتركة بـ `src/mocks/people.ts` (`mockPeople` 24 موظف و`mockDepartments` 6 أقسام، نفس الـ prototype، والحسابات الثلاثة ids 1 و2 و5 بنفس إيميلات الدخول، و`findPerson` `findDepartment` `directReportsOf`). لـ 1.4 و1.5: ابنوا mocks الموظفين والأقسام فوقها بدل seed جديد عشان البطاقة والقوائم يضلّوا متطابقين. `GET /employees/:id/card` mock بـ `src/mocks/employee-card.ts` فلا تعيدوه بـ `features/employees/mocks.ts`.
- 2026-12-01 — feat/shared-components — لـ 1.4 (`feat/employees`): القائمة `usePagedList` + `ListPanel` مع `PersonCell` بأول عمود و`RowActions` بآخر عمود و`noun="employee"`، والتفاصيل `BackLink` + `DetailHero` (مع `userId` بيفتح البطاقة) + `Tabs` + `DetailGrid`، والنموذج `Field` بـ `Panel` و`ActionBar` تحت. لـ 1.5 (`feat/departments`): `useList` (الأقسام قليلة) + `ListPanel`، المدير `PersonCell`، الأعضاء `PersonStack`، والإضافة والتعديل `Modal`، والأزرار حسب الدور مش الصفحة كلها (UI_GUIDE).
- 2026-12-01 — feat/shared-components — `WorkdayRibbon` بياخد `checkIn`/`checkOut` بصيغة `HH:mm` (حوّل من رد الباك قبل)، والساعة الحالية حقيقية وبتتحدّث كل 30 ثانية (أو `now="HH:mm"` للتجربة). `StatCard` بيعدّ من صفر لـ `value` ومعه `loading`.
- 2026-12-06 — feat/auth-login — `/login` مسجّل بـ `publicRoutes` ملفوف بـ `RedirectIfAuthenticated` (عبر `pages/LoginRoute.tsx`)، فالـ router بيتخطى `src/app/auth/LoginFallback.tsx` لحاله. ممكن يتحذف ببرانش `chore/` صغير.
- 2026-12-06 — feat/auth-login — `PasswordInput` (زر إظهار/إخفاء) و`EmailInput` و`AuthLayout` و`Network` بـ `src/features/auth-login/components`. `PasswordStrength` ما انبنى. لـ `feat/account` (1.2): بنحتاج `PasswordInput` هناك، فلازم ينتقل لـ `components/ui` ببرانش `chore/` قبلها.
- 2026-12-06 — feat/auth-login — فروق عن الـ prototype: حذفت حالة "locked" (الباك ما فيه قفل) ورسالة النجاح (الحارس بيحوّل فوراً بعد الدخول). أخطاء الدخول: 401 بيانات غلط، 429 محاولات كثيرة، وأي خطأ ثاني بتنعرض رسائل الباك. أزرار الحسابات التجريبية الثلاثة بتظهر بس مع `VITE_USE_MOCK=true`.
- 2026-12-06 — feat/auth-login — `Input` المشترك بيحسب مكان الأيقونة (`leading`/`trailing`) والمسافة حسب اتجاه عنصره، فمع `dir="ltr"` على الـ input بصفحة RTL بتتراكب الأيقونة مع النص. الحل بصفحة الدخول: لف الحقل بـ `<div dir="ltr">`. بينفع أي ميزة بتستعمل `Input` مع أيقونة بحقل LTR.
- 2026-12-06 — feat/auth-login — تسميات الحقول بصفحة الدخول أكبر وأغمق من `Field` الافتراضي (تعديل داخل الفورم فقط). لو بدكم نفس الشي بكل `Field`، برانش `chore/` على `components/ui/Field.tsx`.
- 2026-12-07 — chore/password-input — بتلغي ملاحظة 2026-12-06 عن `PasswordInput`: صار `PasswordInput` (زر إظهار/إخفاء، ملفوف بـ `<div dir="ltr">`) و`PasswordStrength` (`value` نص، بيعرض شريط القوة وقواعد كلمة المرور) من `@/components/ui`. القواعد بـ `@/lib/password` (`passwordRules` `passwordScore`)، ومفاتيح الترجمة `pw.*` مشتركة بـ `src/i18n/password.ts` ومتاحة بـ `useI18n()` بدون dictionary. صفحة الدخول بتستعمل المشترك، وانحذف `PasswordInput` ومفتاحا `login.showPassword` و`login.hidePassword` من `auth-login`. جاهز لـ `feat/account` (1.2).
- 2026-12-07 — feat/account — `/account/profile` و`/account/password` مسجّلين بـ `nav` مع `sidebar: false` (بيفتحوا من `AccountMenu`)، وصلاحيتهم `/account/*` لكل الأدوار الثلاثة. ما استعملت `parent` ولا `tabs` لأن ما كان واضح كيف الـ breadcrumb بيقرأ `parent`؛ لو بدكم breadcrumb "الحساب > الملف الشخصي" عدّلوها بـ `index.ts` الميزة.
- 2026-12-07 — feat/account — تخمين من `API_MAP.md` (ما بيحدد الردود): `PUT /users/me` بيرجّع `User`، و`PATCH /users/me/password` ما بنعتمد على ردّه. بعد الحفظ بنعمل invalidate لـ `['auth', 'me']` و`['employees']` فالشريط والبطاقة بيتحدّثوا بدون ما نعتمد على شكل الرد. الاسمين بيتبعتوا دايماً، والهاتف والصورة بس لما يتغيّروا (الصورة 1-255 فما بتتبعت فاضية).
- 2026-12-07 — feat/account — تخمين: كلمة المرور الحالية الغلط بالـ mock بترجّع 400 `Current password is incorrect`، والصفحة بتعرض "غير صحيحة" لو الرد 400 أو 401 ورسالته فيها "current password"، وغير هيك بتعرض رسائل الباك. لو الباك الحقيقي بيرجّع 401، الـ interceptor بـ `http.ts` بيحاول refresh قبلها، ولازم يتأكد وقت دمج الباك.
- 2026-12-07 — feat/account — صفحة الملف: المسمى والقسم والمدير من `useEmployeeCard` (بتختفي لو البطاقة ما إجت). تاريخ التعيين ونوع التوظيف مش معروضين (مش بالبطاقة)، ولوحة "مهاراتي" ما انبنت (بتنضاف مع 4.5 feat/skills). ورسالة نجاح تغيير كلمة المرور بدون "سُجّل خروجك من الأجهزة الأخرى" لأن الباك مش مثبت إنه بيعمله.
- 2026-12-07 — feat/account — الـ mocks (`features/account/mocks.ts`) بتعدّل `mockAccounts` و`mockPeople` بالذاكرة، فالاسم والصورة والكلمة الجديدة بتظهر بالبطاقة وصفحة الدخول، وبترجع لأصلها بإعادة تحميل الصفحة.
- 2026-12-07 — feat/notifications — الجرس (`NotificationBell`) مسجّل بـ `topbar: [...]` من `index.ts` بدون لمس ملفات الشريط، و`/notifications` بـ `nav` مع `sidebar: false` وصلاحيته للأدوار الثلاثة. الجرس بيستورد `TileButton` من `@/components/layout/TopbarParts` مباشرة (مش من `index`) لتجنّب استيراد دائري عبر `AppShell`.
- 2026-12-07 — feat/notifications — تخمين من `API_MAP.md` (ما بيحدد الردود): `GET /notifications/count` بيرجّع `{ count }`، والقائمة `Paginated<AppNotification>`، وردود `PATCH` و`DELETE` ما بنعتمد عليها (بنعمل invalidate لـ `['notifications']`). لازم يتأكدوا وقت دمج الباك.
- 2026-12-07 — feat/notifications — الباك بيرجّع `title` و`message` نصوص جاهزة (حد أقصى 150 و500)، فما في `render.ts` ولا `params` متل الـ prototype. الـ mock بيخزّنها بالعربي والإنجليزي وبيرجّعها حسب `getLang()` وقت الطلب، وأسماء الأشخاص عربية من `mockPeople`.
- 2026-12-07 — feat/notifications — الصفحة بتجيب أول 100 إشعار (`page=1&limit=100`) وبتفلتر الكل/غير المقروءة بالواجهة وعدّاد التبويبات منها، فما في ترقيم صفحات. الجرس بيجيب آخر 8، وعدّاده من `/notifications/count` وبيتحدّث كل 60 ثانية وبعد كل تعليم أو حذف.
- 2026-12-07 — feat/notifications — الـ mocks (`features/notifications/mocks.ts`): نفس إشعارات الـ prototype لكل دور (HR 8، المدير 5، الموظف 7)، بتتعدّل بالذاكرة (تعليم وحذف) وبترجع لأصلها بإعادة تحميل الصفحة. مفاتيح الصفحة `notifications.*`، والجرس بيستعمل مفاتيح `top.*` المشتركة.
- 2026-12-08 — feat/requests — المسارات: `/requests` (طلباتي) و`/requests/new` و`/requests/approvals` و`/requests/all` و`/requests/:id`. صلاحية `approvals` و`all` للـ HR والمدير بس (والمدير بيشوف `all` كـ "طلبات الفريق")، والباقي للأدوار الثلاثة بقواعد صريحة. القائمة الجانبية عنصران: `requests` للـ HR والمدير (يفتح `/requests/approvals` مع badge للمعلّقة، وطلبات المدير نفسه ما بتنعدّ) و`my-requests` للموظف. التابات هلأ بس تبويبات الطلبات الأربعة؛ تابات الأرصدة وأنواع الإجازات بتنضاف بـ 2.2 بتعديل `features/requests/index.ts`. `group: 'work'` تخمين (ما انشاف group البروتوتايب)، وأمر "طلب جديد" بلوحة الأوامر.
- 2026-12-08 — feat/requests — تخمين من `API_MAP.md` (ما بيحدد الردود): `GET /leave-types` بيرجّع `Paginated<LeaveType>`، و`GET /leave-balances/me` مصفوفة `LeaveBalance[]`، وقائمة الطلبات فيها `user` و`reviewer` (`user_id` `first_name` `last_name` `profile_image`)، و`GET /loan-repayments/loan/:id` بيرجّع `LoanSchedule` (ملخص + `installments`). نصوص الأخطاء بالـ mock تخمين: `No balance calculated for this leave type` و`Insufficient leave balance` و`Only pending requests can be reviewed` و`You cannot review your own request` و`Request with ID {id} not found`. لازم يتأكدوا وقت دمج الباك.
- 2026-12-08 — feat/requests — فروق عن الـ prototype: القوائم بتجيب `GET /requests?limit=100` مرة وحدة وبتفلتر وبتبحث وبترقّم بالواجهة؛ ما في "تراجع" بعد الاعتماد أو الرفض (الباك ما فيه)؛ زر "ناقش" مؤجل لـ 4.2 messages؛ لوحة دعم القرار بدون كتلة الرصيد (بتحتاج `/leave-balances` للـ HR وبتنضاف بـ 2.2)، والغياب المتداخل محسوب على الطلبات المحمّلة (للمدير فريقه، وللـ HR الكل) مش حسب القسم لأن قائمة الطلبات ما فيها القسم؛ حدود القرض بالنموذج `>= 1` بس (حسب الباك)؛ المرفق بيتبعت اسمه بس بحقل `attachment`؛ ما في `review_notes` لأن الباك بيتجاهله.
- 2026-12-08 — feat/requests — لـ 2.2 (`feat/leave`): أنواع الإجازات والأرصدة موجودة هلأ جوّا `features/requests` (`useLeaveTypes` و`useMyBalances` بـ `hooks.ts`، ومعالجات `GET /leave-types` و`GET /leave-balances/me` وبيانات الأرصدة بـ `mocks.ts`، ومفاتيح `leaveTypesKey` و`leaveBalancesKey`). لما تبنوا 2.2 انقلوها لـ `features/leave` ووسّعوها (CRUD الأنواع، أرصدة الكل) وخلّوا `requests` يستورد منها. الـ mock بيزيد `used_days` عند اعتماد إجازة مدفوعة.
- 2026-12-08 — feat/requests — `hooks.ts` بعد أي إنشاء أو مراجعة أو حذف بيعمل invalidate لـ `['requests']` و`['leave-balances']` و`['notifications']`، والـ mocks ما بتولّد إشعارات بين الميزات. روابط اسم الموظف بصفحة التفاصيل (`/employees/:id` للـ HR و`/org-chart/:id` لغيره) متل الـ prototype، وبتفتح 404 لحد ما 1.4 و2.4 يتدمجوا. مفاتيح `req.days` و`req.loanSummary` و`repay.pending` و`repay.paid` مضافة بـ `features/requests/i18n.ts` لأنها مش بالقاموس المشترك، وألوان الحالات (معلّق أصفر، معتمد أخضر، مرفوض أحمر) تخمين.