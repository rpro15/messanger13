## Data Model: User Authentication (001-user-auth)

### Entities

- **User**
  - `id` — unique identifier (UUID).
  - `email` — unique, validated email address.
  - `passwordHash` — salted bcrypt/argon2 hash of the user password.
  - `createdAt` / `updatedAt` — timestamps.
  - `lastLoginAt` — last successful login time (optional).
  - `status` — active/disabled/banned (NEEDS CLARIFICATION for exact enum).

- **PasswordResetToken**
  - `id` — unique identifier (UUID).
  - `userId` — reference to `User`.
  - `token` — secure random string (hashed at rest if required).
  - `expiresAt` — expiry timestamp.
  - `usedAt` — timestamp when token was consumed (nullable).

- **AuthLog**
  - `id` — unique identifier (UUID).
  - `userId` — optional reference to `User` (for failed logins by unknown email it may be null).
  - `eventType` — login_success, login_failure, password_reset_requested, password_reset_completed, account_locked, etc.
  - `ip` — IP address (NEEDS CLARIFICATION for exact retention and anonymization).
  - `userAgent` — optional user agent string (NEEDS CLARIFICATION for retention/anonymization).
  - `createdAt` — event timestamp.

### Relationships

- `User` 1 — *N* `PasswordResetToken` (over time; only a subset active).
- `User` 1 — *N* `AuthLog`.

### Validation & Constraints

- `User.email` MUST be unique and conform to standard email format.
- `User.passwordHash` MUST always be created via bcrypt or argon2; raw passwords MUST NOT be stored.
- `PasswordResetToken.expiresAt` MUST be in the future at creation time; tokens MUST be invalidated after first use.
- `AuthLog.eventType` MUST use a controlled vocabulary to simplify analytics and alerting.

