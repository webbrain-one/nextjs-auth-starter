# Quasar Internal Session Key (`quasar-internal-key`)

## Purpose

The `quasar-internal-key` is a secure, short-lived, revocable session token issued by the API Gateway after validating a user's JWT. It acts as a "wristband" for the user's session across all Quasar microservices.

## Structure

- **Format**: JWT (signed with API Gateway's private key, or an encrypted random string with session lookup)
- **Claims**:

  - `sub`: User ID
  - `iat`: Issued at timestamp
  - `exp`: Expiry timestamp (short-lived, e.g., 15-30 min)
  - `jti`: Unique session ID (for revocation)
  - `role`: User role (optional)
  - `scope`: Permissions/entitlements (optional)
  - `origin`: Source of authentication (optional)
- **Example Payload**:

```json
{
  "sub": "user-uuid",
  "iat": 1715472000,
  "exp": 1715472900,
  "jti": "session-uuid",
  "role": "user",
  "scope": "read:all write:profile",
  "origin": "auth.quasar.nexus"
}
```

## Validation

- All microservices trust the API Gateway's public key
- On each request, the internal key is validated for:
  - Signature
  - Expiry
  - Revocation (optional: maintain a session blacklist/whitelist)
- If valid, request is allowed; otherwise, rejected

## Revocation

- On logout or suspicious activity, add `jti` to a denylist (in-memory cache or DB)
- Optionally, rotate keys periodically for enhanced security

## Best Practices

- Keep internal key short-lived
- Never expose API Gateway private key outside trusted infra
- Use HTTPS everywhere
- Audit and log all session key issuance and validation

---

## Reference Implementation

### Issuing the Internal Session Key (API Gateway)

```typescript
import jwt from "jsonwebtoken";

const INTERNAL_KEY_SECRET = process.env.INTERNAL_KEY_SECRET!; // Store securely

export function issueInternalSessionKey({
  userId,
  role,
  scope,
  origin,
  ttlSeconds = 1800, // 30 minutes default
}: {
  userId: string;
  role?: string;
  scope?: string;
  origin?: string;
  ttlSeconds?: number;
}) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: userId,
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomUUID(),
    role,
    scope,
    origin,
  };
  return jwt.sign(payload, INTERNAL_KEY_SECRET, { algorithm: "HS256" });
}
```

### Validating the Internal Session Key (Microservices)

```typescript
import jwt, { JwtPayload } from "jsonwebtoken";

export function validateInternalSessionKey(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, process.env.INTERNAL_KEY_SECRET!);
    // Optionally: check jti against denylist for revocation
    return decoded as JwtPayload;
  } catch (err) {
    return null;
  }
}
```

### Notes

- Use `HS256` for shared secret or `RS256` for public/private keypair (recommended for large orgs)
- Store secrets securely (env vars, secret manager)
- Add revocation logic by maintaining a denylist of `jti` values

---

## Monitoring & Auditing

All session key events should be logged for audit and security purposes. Use a centralized logger in production (Winston, Datadog, etc.).

**Example Logger Utility:**

```typescript
// utils/logger.ts
export function logEvent(event: string, details: Record<string, any>) {
  console.log(`[${new Date().toISOString()}] ${event}:`, JSON.stringify(details));
}
```

**Integration Points:**

- On session key issuance:

  ```typescript
  logEvent("SESSION_KEY_ISSUED", { userId, jti: payload.jti, iat: payload.iat, exp: payload.exp, origin });
  ```

- On validation:

  ```typescript
  logEvent("SESSION_KEY_VALIDATED", { sub: decoded.sub, jti: decoded.jti, iat: decoded.iat, exp: decoded.exp });
  ```

- On revocation:

  ```typescript
  logEvent("SESSION_KEY_REVOKED", { jti, reason: "logout" });
  ```

---

## Advanced Features: RBAC, MFA, Organization/Team Support

### Role-Based Access Control (RBAC)

- Add a `roles` or `permissions` field to your user model and JWT.
- Enforce RBAC in the API Gateway and microservices by checking user roles/permissions.
- Example claim:

  ```json
  {
    "sub": "user-uuid",
    "role": "admin",
    "permissions": ["read:all", "write:profile"]
  }
  ```

### Multi-Factor Authentication (MFA)

- Add an `mfa_enabled` flag to your user model.
- On login, require MFA challenge if enabled (TOTP, SMS, etc.).
- Store MFA secrets securely (env vars or secret manager).

### Organization/Team Support

- Add `organizationId` or `teamId` to your user model and JWT claims.
- Allow users to belong to multiple orgs/teams (many-to-many relationship).
- Enforce org/team context in API Gateway and microservices.

---

For SSO and extensibility, see `AUTHENTICATION_FLOW.md`.
