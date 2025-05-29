# Authentication Flow

## Overview

This document describes the authentication flow for the Quasar Authentication Microservice, including the new API-only database access pattern and test/dev script organization.

---

## Key Principles

- **All database access (Prisma) is performed via API routes only.**
- **The NextAuth.js credentials provider calls an internal API endpoint for authentication.**
- **Test/dev scripts are located in `__tests__/setup/`.**

---

## Credentials Authentication Flow

1. User submits login form.
2. NextAuth credentials provider calls `/api/auth/credentials-auth` via `fetch`.
3. The API route uses `authenticateUser` (Prisma) to validate credentials.
4. User data is returned to NextAuth and session is established.

---

## Why This Pattern?

- Ensures compatibility with Vercel/Next.js (no Node.js built-ins in client/shared code).
- Keeps all server-only logic in API routes, improving security and maintainability.
- Simplifies local development and production deployment.

---

## Test/Dev Script Organization

- All test/dev scripts (e.g., database connection tests) are in `__tests__/setup/`.
- No test/dev scripts should be in the root or scripts/ directory.

---

## For More Information

- See `README.md` and `DEPLOYMENT.md` for best practices and environment setup.
- See `SQLITE_GUIDE.md` for local development details.

# Quasar Nexus Authentication & Session Architecture

## Overview
This document describes the authentication, authorization, and session management architecture for the Quasar Nexus ecosystem. It is designed for extensibility, security, and seamless integration across all microservices.

## Components
- **auth.quasar.nexus**: Authentication microservice (handles login, registration, JWT issuance)
- **api.quasar.nexus**: API Gateway (validates JWT, issues internal session key)
- **db.quasar.nexus**: Database microservice (stores user data, profiles, audit logs)
- **Other Microservices**: Consume the internal session key for secure, unified user sessions

## High-Level Flow
1. **User Authentication**
   - User logs in (OAuth or credentials) via auth.quasar.nexus
   - On success, receives a signed JWT (short-lived, stateless)
2. **API Gateway Validation**
   - Client sends JWT to api.quasar.nexus
   - API Gateway validates JWT signature/claims
   - Issues a `quasar-internal-key` (short-lived, revocable session token)
3. **Session Propagation**
   - Client uses `quasar-internal-key` for all future requests
   - API Gateway validates this key and routes requests to microservices
   - Downstream services trust requests with a valid internal key

## Sequence Diagram
See `AUTHENTICATION_FLOW.drawio.svg` for a visual representation.

## Best Practices
- JWT is stateless, short-lived, and contains only essential claims (user id, role, etc.)
- Internal key is revocable and used for all microservice-to-microservice authentication
- User data is stored in db.quasar.nexus, not in JWT
- API Gateway is the only entry point for external requests

## Extensibility
- Add new OAuth providers in `auth.quasar.nexus` without changing downstream services
- Add new microservices by trusting the API Gateway and internal key
- Future support for SSO, MFA, or custom claims is straightforward

---

## SSO (Single Sign-On) & Enterprise Providers

- To add SSO (Google Workspace, Microsoft Entra ID, Okta, etc.), simply add a new provider in `auth.quasar.nexus` using NextAuth.js's provider system.
- For SAML or OIDC enterprise SSO, use a compatible NextAuth.js provider or a custom callback.
- Store SSO metadata (provider, org, etc.) in the user profile for auditing and access control.
- For advanced SSO, MFA, RBAC, and org/team support, see `SESSION_KEY_STRUCTURE.md`.

For detailed session key structure and validation, see `SESSION_KEY_STRUCTURE.md`.
