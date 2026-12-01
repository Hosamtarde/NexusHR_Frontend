# NexusHR Frontend — الحالة

## الوضع الآن (آخر تحديث: 2026-12-01)
- ✅ خلص: 0.0 project-setup، 0.1 avatar-helper، 0.2 ui-kit، 0.3 core-api-auth، 0.4 app-shell
- 🔄 حسام: 0.5 shared-components (على main دغري)
- 🔄 بهاء: 1.1 auth-login (جاهز يبدأ)
- ⏭️ التالي: بهاء 1.2 account و1.3 notifications، حسام 1.4 employees و1.5 departments بعد 0.5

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
| 0.5 | feat/shared-components | حسام | 🔄 | | ⬜ |
| 1.1 | feat/auth-login | بهاء | ⬜ | | ⬜ |
| 1.2 | feat/account | بهاء | ⬜ | | ⬜ |
| 1.3 | feat/notifications | بهاء | ⬜ | | ⬜ |
| 1.4 | feat/employees | حسام | ⬜ | | ⬜ |
| 1.5 | feat/departments | حسام | ⬜ | | ⬜ |
| 2.1 | feat/requests | بهاء | ⬜ | | ⬜ |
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
