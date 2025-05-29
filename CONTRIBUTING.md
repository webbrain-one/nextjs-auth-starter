# Contributing to Quasar Authentication Microservice

Thank you for your interest in contributing! Please follow these guidelines to help us maintain a high-quality, secure, and maintainable codebase.

---

## Getting Started

1. **Fork the repository** and clone your fork.
2. **Install dependencies** using `pnpm install`.
3. **Copy and configure environment variables**:
   - Copy `.env.example` to `.env.local` and update as needed.
4. **Run the development server**:
   - `pnpm dev`
5. **Run tests**:
   - Unit/integration: `pnpm exec vitest`
   - E2E: `pnpm exec playwright test`

---

## Code Style & Best Practices

- Use TypeScript and follow the existing code style (see `.eslintrc.json`).
- Comment code clearly, especially for complex logic.
- Prefer modular, reusable, and secure code.
- Avoid secrets or credentials in code or logs.

---

## Making Changes

- Create a new branch for each feature or bugfix.
- Write clear, descriptive commit messages.
- Update/add documentation as needed.
- Ensure all tests pass before submitting a PR.

---

## Pull Requests

- Use the provided PR template.
- Reference related issues in your PR description.
- Ensure your PR is focused and minimal.
- Be responsive to review feedback.

---

## Reporting Issues

- Use the provided issue templates for bugs and feature requests.

---

## Code of Conduct

- Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## TODO: Onboarding Guide & Advanced Collaboration

- We will add detailed onboarding and advanced AI/automation collaboration guides in the future.

## Advanced: AI & Automation Onboarding

- Autonomous agents and AI contributors are welcome! Please:
  - Clearly document all automated changes in PR descriptions.
  - Reference the AGENTS.md for agent-specific instructions.
  - Ensure all code passes CI and follows security best practices.

## Pull Requests & Issues

- Use the provided PR and issue templates.
- For significant changes, open an issue first to discuss.
- All PRs are reviewed for security, clarity, and maintainability.
- Be responsive to feedback and ready to iterate for quality.
