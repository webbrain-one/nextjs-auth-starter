# AGENTS.md

## Purpose

This `AGENTS.md` file is the authoritative agent instruction and context document for the `quasar-authentication` repository, part of the QUASAR Nexus ecosystem. It is intended for use by autonomous coding agents (such as Codex or Windsurf Cascade) that interact with, maintain, or extend this repository. The content herein should be treated as fallback, canonical instructions for agent-driven work, supplementing or overriding prompt-level guidance as needed.

---

## Repository Overview

This repository implements the **authentication microservice** for QUASAR Nexus. It is a modern, secure, and extensible authentication system based on Next.js (App Router), Auth.js (NextAuth v5), Prisma, and pnpm. It supports multiple OAuth providers, session management, and seamless integration with other QUASAR Nexus services.

### Key Features

- **Next.js (App Router, TypeScript, Tailwind CSS)**: Modern, scalable web app architecture
- **Auth.js (NextAuth v5)**: Secure, extensible authentication with OAuth (Google, GitHub, Microsoft Entra ID)
- **Prisma**: Type-safe database access and migrations
- **pnpm**: Fast, disk-efficient package management
- **Codex Secrets Panel**: All secrets/environment variables are managed securely (never hardcoded)
- **Professional UX**: Smooth, branded sign-in flow, dashboard, and error handling

---

## Agent Instructions

### General Principles

1. **Respect This Document**: Treat this file as the primary source of truth for agent behavior and repository context.
2. **Security First**: Never expose or commit secrets. All sensitive data must be referenced via environment variables managed in Codex Secrets.
3. **Conventional Commits**: All commits must follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) with a present-tense verb (e.g., `feat(auth): add JWT rotation`).
4. **pnpm Only**: Use `pnpm` for all dependency management and scripts. Do not use npm or yarn.
5. **Linting and PRs**: Run `pnpm biome check --apply .` before submitting or merging any pull request.
6. **Testing**: All new code must be accompanied by appropriate unit/integration tests using `vitest`.
7. **Documentation**: Update this file and other relevant docs if architectural or workflow changes are made.

### Coding & Workflow

- **Environment Variables**: Required for Auth.js and OAuth setup. See below for the full list. Never hardcode secrets.
- **OAuth Providers**: Google, GitHub, and Microsoft Entra ID are supported. Provider credentials must be set in the environment.
- **Session Handling**: Use the `auth()` helper from `lib/auth.ts` for server-side session access. Redirect unauthenticated users to `/signin`.
- **Redirects**: After successful authentication, redirect users to `/dashboard` by default, or to a `callbackUrl` if specified.
- **Dashboard**: The dashboard displays user profile, session details, and links to other QUASAR Nexus services.
- **Error Handling**: Show user-friendly error pages for auth failures or missing configuration.

### Required Environment Variables

- `AUTH_SECRET`: Random string for JWT signing
- `AUTH_URL`: Authentication microservice URL (e.g., [http://auth.quasar.nexus](http://auth.quasar.nexus))
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`: Google OAuth credentials
- `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`: GitHub OAuth credentials
- `AUTH_MICROSOFT_ENTRA_ID_CLIENT_ID` / `AUTH_MICROSOFT_ENTRA_ID_CLIENT_SECRET` / `AUTH_MICROSOFT_ENTRA_ID_TENANT_ID`: Microsoft Entra ID credentials

### Best Practices

- **Secrets**: Always use the Codex Secrets panel for secret management. Never commit secrets to the repository.
- **Accessibility & UX**: Maintain high standards for accessibility, responsiveness, and user experience.
- **Extensibility**: Write modular, maintainable code to support future providers or features.
- **Integration**: Ensure changes do not break integration with other QUASAR Nexus services.

---

## Example Workflow for Agents

1. **Install dependencies:**

## NextAuth.js Type Augmentation

All NextAuth.js type augmentations **must** be centralized in the `types/next-auth.d.ts` file only. This is crucial for maintaining type consistency across the project and preventing build-time or run-time type conflicts.

Do not declare or augment NextAuth.js interfaces (like `Session`, `User`, `JWT`) in any other file (e.g., `lib/auth.ts` or individual component files).

Refer to `types/next-auth.d.ts` for the canonical definitions.


