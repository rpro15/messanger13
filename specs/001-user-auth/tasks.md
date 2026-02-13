# Tasks: User Authentication (001-user-auth)

**Input**: Design documents from `/specs/001-user-auth/`  
**Prerequisites**: `plan.md`, `spec.md`, `data-model.md`, `contracts/`, `quickstart.md`, `research.md`

**Tests**: Основные тесты для критичных auth-флоу включены (HTTP/API и базовый UI).

**Organization**: Задачи сгруппированы по фазам и user story, чтобы каждая история была независимо реализуема и тестируема.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Можно выполнять параллельно (разные файлы, нет прямой зависимости).
- **[Story]**: US1, US2, US3 — соответствует User Story 1/2/3 в `spec.md`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Базовая инфраструктура проекта и конфиг для реализации auth.

- [X] T001 Настроить базовую структуру репозитория `client/`, `server/`, `shared/` в соответствии с `plan.md`
- [X] T002 [P] Добавить базовые конфигурации TypeScript и ESLint/Prettier в `server/tsconfig.json`, `server/.eslintrc.*`, `client/tsconfig.json`
- [X] T003 [P] Настроить общие скрипты в `server/package.json` и `client/package.json` (build, dev, test)
- [X] T004 [P] Создать базовую структуру каталогов для auth в `server/src/{routes,controllers,middleware,models,utils}` и `client/src/{pages,components,stores}`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Основа, без которой нельзя реализовывать user stories (БД, Prisma, базовые middlewares).

**⚠️ CRITICAL**: Любая работа по user story блокируется до завершения этой фазы.

- [X] T005 Настроить подключение к PostgreSQL и Prisma в `server/prisma/schema.prisma` и `server/src/utils/db.ts`
- [X] T006 Создать Prisma-модели `User`, `PasswordResetToken`, `AuthLog` в `server/prisma/schema.prisma` на основе `data-model.md`
- [ ] T007 Применить миграции Prisma для auth-сущностей (`npx prisma migrate dev`) и задокументировать в `specs/001-user-auth/quickstart.md` (обновить при необходимости)
- [X] T008 [P] Настроить базовый Express-приложение c роутингом и JSON-body парсером в `server/src/index.ts` и `server/src/routes/index.ts`
- [X] T009 [P] Реализовать общие middleware для логирования и обработки ошибок в `server/src/middleware/{logger.ts,errorHandler.ts}`
- [X] T010 [P] Реализовать вспомогательные функции для хеширования паролей и проверки хеша (bcrypt/argon2) в `server/src/utils/password.ts`
- [ ] T011 [P] Настроить базовую структуру клиентского приложения (router, layout) в `client/src/main.tsx` и `client/src/routes/*`

**Checkpoint**: БД, Prisma, базовый Express и инфраструктура готовы — можно реализовывать user stories.

---

## Phase 3: User Story 1 - Email/password registration & login (Priority: P1) 🎯 MVP

**Goal**: Пользователь может зарегистрироваться по email+паролю, залогиниться и выйти из системы.

**Independent Test**: Используя только флоу регистрации/логина/выхода, пользователь может создать аккаунт, войти и выйти; все данные и токены корректно создаются и инвалидируются.

### Tests for User Story 1

- [X] T012 [P] [US1] Добавить контрактные тесты для `/auth/register` и `/auth/login` в `server/tests/contract/auth.register-login.spec.ts` на основе `contracts/auth.yaml`
- [X] T013 [P] [US1] Добавить интеграционные тесты backend-флоу регистрации/логина в `server/tests/integration/auth.register-login.spec.ts`
- [ ] T014 [P] [US1] Добавить базовый UI-тест happy-path регистрации/логина в `client/tests/auth.register-login.spec.tsx`

### Implementation for User Story 1

- [X] T015 [P] [US1] Реализовать Prisma-репозиторий пользователя в `server/src/models/user.repository.ts` (создание, поиск по email, обновление lastLoginAt)
- [X] T016 [P] [US1] Реализовать сервис регистрации/логина в `server/src/services/auth.service.ts` (используя `password.ts` и `user.repository.ts`)
- [X] T017 [P] [US1] Реализовать контроллеры `registerUser` и `loginUser` в `server/src/controllers/auth.controller.ts`
- [X] T018 [US1] Настроить роуты `/auth/register` и `/auth/login` в `server/src/routes/auth.routes.ts` и подключить в `server/src/routes/index.ts`
- [X] T019 [US1] Реализовать выдачу JWT (и refresh-токена при необходимости) в `server/src/utils/jwt.ts` и интегрировать в `auth.service.ts`
- [X] T020 [US1] Реализовать логирование событий `login_success`, `login_failure` в `server/src/models/auth-log.repository.ts` и вызывать из `auth.service.ts`
- [X] T021 [US1] Добавить базовый rate limiting/lockout по email/IP для `/auth/login` в `server/src/middleware/rateLimit.ts`
- [ ] T022 [P] [US1] Реализовать страницу регистрации и формы в `client/src/pages/RegisterPage.tsx` и связанные UI-компоненты в `client/src/components/auth/*`
- [ ] T023 [P] [US1] Реализовать страницу логина в `client/src/pages/LoginPage.tsx` и интегрировать с API (`client/src/services/authApi.ts`)
- [ ] T024 [US1] Реализовать хранение auth-состояния (токен, пользователь) в `client/src/stores/authStore.ts` и hook `useAuth` в `client/src/hooks/useAuth.ts`
- [ ] T025 [US1] Реализовать кнопку/меню выхода и вызов `/auth/logout` (или локальную инвалидацию токена) в `client/src/components/auth/LogoutButton.tsx`

**Checkpoint**: Регистрация, логин и логаут работают end-to-end, тесты US1 зелёные.

---

## Phase 4: User Story 2 - Password reset flow (Priority: P2)

**Goal**: Пользователь может запросить сброс пароля по email и установить новый пароль по токену.

**Independent Test**: Только с использованием флоу "забыл пароль" пользователь может восстановить доступ к аккаунту; старый пароль становится недействительным.

### Tests for User Story 2

- [ ] T026 [P] [US2] Добавить контрактные тесты для `/auth/password/forgot` и `/auth/password/reset` в `server/tests/contract/auth.password-reset.spec.ts` на основе `contracts/auth.yaml`
- [ ] T027 [P] [US2] Добавить интеграционные тесты флоу сброса пароля в `server/tests/integration/auth.password-reset.spec.ts`
- [ ] T028 [P] [US2] Добавить UI-тест флоу "забытый пароль" в `client/tests/auth.password-reset.spec.tsx`

### Implementation for User Story 2

- [ ] T029 [P] [US2] Реализовать репозиторий `PasswordResetToken` в `server/src/models/password-reset-token.repository.ts`
- [ ] T030 [P] [US2] Реализовать сервис генерации и верификации токенов сброса в `server/src/services/password-reset.service.ts`
- [ ] T031 [US2] Интегрировать SMTP (или mock-отправку писем в dev) в `server/src/utils/email.ts` и вызывать из `password-reset.service.ts`
- [ ] T032 [US2] Реализовать контроллеры `requestPasswordReset` и `resetPassword` в `server/src/controllers/auth.controller.ts`
- [ ] T033 [US2] Настроить роуты `/auth/password/forgot` и `/auth/password/reset` в `server/src/routes/auth.routes.ts`
- [ ] T034 [US2] Логировать события `password_reset_requested`, `password_reset_completed` через `AuthLog` в `auth-log.repository.ts`
- [ ] T035 [P] [US2] Реализовать страницы "Забыли пароль?" и "Новый пароль" в `client/src/pages/ForgotPasswordPage.tsx` и `client/src/pages/ResetPasswordPage.tsx`
- [ ] T036 [US2] Интегрировать эти страницы с API через `client/src/services/authApi.ts` и отобразить состояния успеха/ошибки

**Checkpoint**: Флоу сброса пароля полностью работает и не ломает US1; все тесты US2 зелёные.

---

## Phase 5: User Story 3 - Basic account state & lockout (Priority: P3)

**Goal**: Система корректно обрабатывает заблокированные/деактивированные аккаунты и временную блокировку после большого числа неуспешных попыток.

**Independent Test**: Можно смоделировать аккаунт в статусе disabled/banned/locked и убедиться, что логин/операции запрещены, при этом обычные активные аккаунты работают нормально.

### Tests for User Story 3

- [ ] T037 [P] [US3] Добавить интеграционные тесты сценариев lockout и статусов аккаунта в `server/tests/integration/auth.lockout-status.spec.ts`
- [ ] T038 [P] [US3] Добавить UI-тест отображения сообщений об ошибках для заблокированных аккаунтов в `client/tests/auth.lockout-status.spec.tsx`

### Implementation for User Story 3

- [ ] T039 [P] [US3] Расширить модель `User` статусами (active/disabled/banned/locked) и применить миграцию в `server/prisma/schema.prisma`
- [ ] T040 [US3] Обновить `auth.service.ts` и middleware, чтобы учитывать статус пользователя при логине и доступе к защищённым ресурсам
- [ ] T041 [US3] Доработать `rateLimit.ts`, чтобы фиксировать и применять временный lockout на основании `AuthLog` и конфигурации
- [ ] T042 [P] [US3] Обновить клиентские компоненты и страницы, чтобы красиво показывать сообщения при блокировке/запрете логина в `client/src/components/auth/*`

**Checkpoint**: Статусы аккаунта и lockout реализованы, не ломают US1/US2; тесты US3 зелёные.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Улучшения, затрагивающие несколько user stories.

- [ ] T043 [P] Обновить документацию по auth-флоу в `docs/auth.md` и синхронизировать с `specs/001-user-auth/quickstart.md`
- [ ] T044 Провести рефакторинг дублирующейся логики в `server/src/services/auth.service.ts`, `password-reset.service.ts`, `auth-log.repository.ts`
- [ ] T045 [P] Добавить дополнительные unit-тесты для edge-cases (e.g., истёкшие токены, повторные запросы) в `server/tests/unit/auth.*.spec.ts`
- [ ] T046 [P] Проверить и при необходимости оптимизировать производительность auth-эндпоинтов (микрооптимизации, индексы) в `server/prisma/schema.prisma` и `server/src/services/*`
- [ ] T047 Провести security-проверку (поверхностный аудит логирования, утечек данных, ошибок) и зафиксировать результаты в `specs/001-user-auth/research.md`
- [ ] T048 [P] Прогнать полный сценарий из `specs/001-user-auth/quickstart.md` и отметить статус выполнения

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Нет зависимостей — можно начинать сразу.
- **Foundational (Phase 2)**: Зависит от Setup — блокирует все user stories.
- **User Stories (Phase 3–5)**: Все зависят от завершения Foundational; US1 (MVP) должна завершиться первой.
- **Polish (Final Phase)**: Зависит от завершения всех желаемых user stories.

### User Story Dependencies

- **User Story 1 (P1)**: Может стартовать сразу после Foundational; не зависит от других stories.
- **User Story 2 (P2)**: Зависит от завершения US1 для переиспользования auth-инфраструктуры; при этом флоу сброса должен быть тестируем отдельно.
- **User Story 3 (P3)**: Зависит от US1 (базовый логин) и частично от US2 (логи и statусы), но тестируемые сценарии статусов и lockout должны быть воспроизводимы независимо.

### Parallel Opportunities

- Все задачи, помеченные `[P]`, можно выполнять параллельно, если они не в одном и том же файле.
- Внутри одной фазы **Phase 1** и **Phase 2** задачи `[P]` могут выполняться независимо.
- После завершения Phase 2 разные разработчики могут параллельно вести работу над US1, US2 и US3, при этом соблюдая зависимости между задачами.

