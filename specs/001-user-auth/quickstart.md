## Quickstart: User Authentication (001-user-auth)

### Prerequisites

- Node.js (LTS), npm or yarn installed.
- PostgreSQL instance available and accessible from the backend.
- Environment variables configured for:
  - Database connection string.
  - JWT secret.
  - SMTP credentials for password reset emails (or mock service in development).

### 1. Setup & Run Services

```bash
# Install dependencies
cd server
npm install

# Apply Prisma migrations (including User, PasswordResetToken, AuthLog)
npx prisma migrate dev

# Start backend
npm run dev

# In a separate terminal: start frontend
cd ../client
npm install
npm run dev
```

### 2. Core Auth Flows to Test

1. **Registration**
   - Open the app in the browser.
   - Go to the registration page.
   - Register with a new email + password.
   - Verify:
     - User is created in DB with a hashed password.
     - User is logged in and receives a valid JWT/session.

2. **Login**
   - Logout if currently logged in.
   - Attempt login with valid credentials.
   - Verify:
     - Successful login returns valid auth token/session.
     - Failed login attempts are logged and subject to rate limiting/lockout.

3. **Password Reset**
   - Request password reset for an existing account.
   - Use the email link/token to set a new password.
   - Verify:
     - Reset token is created, then marked used/expired.
     - Old password no longer works; new one works.

4. **Security Checks**
   - Confirm that plaintext passwords are never logged.
   - Confirm that repeated failed logins trigger rate limiting or temporary lockout.

