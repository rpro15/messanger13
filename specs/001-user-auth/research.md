## Research: User Authentication (001-user-auth)

### Decisions Already Taken

- **Primary auth method**: Email + password as the main authentication method, with the ability to add social logins later without breaking existing flows.
- **Password storage & login security**: Passwords are stored as salted bcrypt or argon2 hashes; plaintext passwords are never stored or logged. Public auth endpoints are protected with rate limiting and/or temporary account lockout after repeated failed attempts.
- **Tech stack**: Backend — Node.js + Express + PostgreSQL + Prisma with JWT-based auth; Frontend — React 18 + TypeScript following the Connect constitution.

### Remaining Unknowns / NEEDS CLARIFICATION

- **Data retention**: How long should user data and auth-related logs (login attempts, lockouts, password reset tokens) be retained to balance auditing, security and privacy?

### Open Research Tasks

- **Retention policy**  
  - Decision: NEEDS CLARIFICATION  
  - Rationale: Constitution requires GDPR-ready data handling and minimal data collection, but no explicit retention window is defined for auth logs and user records.  
  - Alternatives considered:  
    - Fixed retention (e.g., 90 days for auth logs, 24 hours for reset tokens).  
    - Configurable retention per environment or tenant.  
    - Indefinite storage with explicit user deletion tools (higher privacy risk).  

