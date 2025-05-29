# Quasar Authentication Microservice - Deployment Guide

## 🚀 Overview

The Quasar Authentication Microservice is a complete, production-ready authentication solution built with:

- **Next.js 15** with App Router
- **NextAuth.js v5** for authentication
- **SQLite** for local data storage (no external dependencies!)
- **Prisma** for database management
- **TypeScript** for type safety
- **Playwright** for end-to-end testing

## 🏗️ Architecture

```text
┌─────────────────────────────────────────────────────┐
│                Quasar Ecosystem                     │
├─────────────────────────────────────────────────────┤
│  quasar.nexus (Landing)  │  atlas.quasar.nexus     │
│                          │  (AI Medical Assistant)  │
├─────────────────────────────────────────────────────┤
│           auth.quasar.nexus (This Service)          │
│  ┌─────────────────────────────────────────────────┐ │
│  │ • User Registration & Login                     │ │
│  │ • JWT Token Generation                          │ │
│  │ • Cross-Subdomain Sessions                      │ │
│  │ • Password Management                           │ │
│  │ • Audit Logging                                 │ │
│  │ • OAuth Integration (GitHub, Google, Microsoft) │ │
│  └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

## 📋 Pre-Deployment Checklist

### Environment Variables Required

Create a `.env.local` file with:

```bash
# NextAuth Configuration
NEXTAUTH_URL=https://auth.quasar.nexus
NEXTAUTH_SECRET=your-super-secure-secret-key-here
AUTH_SECRET=your-super-secure-secret-key-here

# Database (SQLite - no external setup needed!)
DATABASE_URL="file:./production.db"

# OAuth Providers (Optional)
AUTH_GITHUB_ID=your_github_app_id
AUTH_GITHUB_SECRET=your_github_app_secret
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
AUTH_MICROSOFT_ENTRA_ID_CLIENT_ID=your_microsoft_client_id
AUTH_MICROSOFT_ENTRA_ID_CLIENT_SECRET=your_microsoft_client_secret
AUTH_MICROSOFT_ENTRA_ID_TENANT_ID=your_microsoft_tenant_id

# Email Service (Optional - for password reset emails)
RESEND_API_KEY=your_resend_api_key
```

### Generate Secure Secrets

```bash
# Generate secure NextAuth secret
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## 🔧 Local Development Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Set Up Database

```bash
# Generate Prisma client
pnpm prisma generate

# Create and migrate database
pnpm prisma db push

# Optional: View database with Prisma Studio
pnpm prisma studio
```

### 3. Run Development Server

```bash
pnpm dev
```

### 4. Run Tests

```bash
# Run all tests
pnpm test

# Run E2E tests
pnpm playwright test

# Run E2E tests with UI
pnpm playwright test --ui
```

## 🌐 Production Deployment

### Vercel (Recommended)

1. **Connect Repository**

   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Deploy
   vercel
   ```

2. **Configure Environment Variables**
   In Vercel dashboard, add all environment variables from `.env.local`

3. **Domain Configuration**
   - Add custom domain: `auth.quasar.nexus`
   - Configure DNS to point to Vercel

### Docker Deployment

1. **Build Docker Image**

   ```bash
   docker build -t quasar-auth .
   ```

2. **Run Container**

   ```bash
   docker run -p 3000:3000 \
     -e NEXTAUTH_URL=https://auth.quasar.nexus \
     -e NEXTAUTH_SECRET=your-secret \
     -e DATABASE_URL="file:./production.db" \
     -v $(pwd)/data:/app/data \
     quasar-auth
   ```

### Traditional Server Deployment

1. **Build Application**

   ```bash
   pnpm build
   ```

2. **Start Production Server**

   ```bash
   pnpm start
   ```

3. **Process Manager (PM2)**

   ```bash
   # Install PM2
   npm install -g pm2

   # Start application
   pm2 start ecosystem.config.js

   # Save PM2 configuration
   pm2 save
   pm2 startup
   ```

## 🔒 Security Configuration

### CORS Setup

The middleware is pre-configured for:

- `https://*.quasar.nexus` (all subdomains)
- `https://quasar.nexus` (root domain)
- `http://localhost:*` (development)

### JWT Configuration

- **Token Expiration**: 2 hours (configurable in `lib/auth.ts`)
- **Secure Cookies**: Enabled in production
- **Cross-Domain**: Configured for subdomain sharing

### Database Security

- **Password Hashing**: bcrypt with 12 salt rounds
- **SQL Injection Protection**: Prisma ORM prevents injection
- **Audit Logging**: All authentication events logged

## 📊 Monitoring & Maintenance

### Health Checks

Add to your monitoring system:

```bash
# Health check endpoint
curl https://auth.quasar.nexus/api/health

# Database connectivity
curl https://auth.quasar.nexus/api/auth/session
```

### Database Maintenance

```bash
# Backup SQLite database
cp production.db backup-$(date +%Y%m%d).db

# View database contents
pnpm prisma studio

# Reset database (DANGER!)
rm production.db && pnpm prisma db push
```

### Log Monitoring

Monitor these key events:

- User registration
- Login attempts (successful/failed)
- Password reset requests
- OAuth authentication
- CORS policy violations

## 🔄 Updates & Migrations

### Updating Dependencies

```bash
# Update all dependencies
pnpm update

# Update Next.js
pnpm add next@latest

# Update NextAuth
pnpm add next-auth@beta
```

### Database Schema Changes

```bash
# After modifying prisma/schema.prisma
pnpm prisma db push

# For production with existing data
pnpm prisma migrate dev --name describe-your-change
```

## 🚨 Troubleshooting

### Common Issues

1. **CSRF Errors**
   - Ensure `NEXTAUTH_URL` matches your domain exactly
   - Check CORS configuration in `middleware.ts`

2. **Database Connection**
   - Verify `DATABASE_URL` path is writable
   - Check file permissions on SQLite database

3. **OAuth Failures**
   - Verify OAuth app configurations
   - Check redirect URLs match exactly

4. **Session Issues**
   - Clear browser cookies
   - Verify JWT secret consistency

### Debug Mode

```bash
# Enable NextAuth debug logging
DEBUG=next-auth* pnpm dev

# Enable all debugging
DEBUG=* pnpm dev
```

## 📈 Performance Optimization

### Production Optimizations

- Enable gzip compression
- Configure CDN for static assets
- Implement Redis for session storage (future enhancement)
- Add database connection pooling

### Caching Strategy

- JWT tokens cached client-side
- Database queries optimized with Prisma
- Static pages cached at CDN level

## 🔮 Future Enhancements

### Planned Features

- [ ] Multi-factor Authentication (MFA)
- [ ] Social Login Providers (Apple, LinkedIn)
- [ ] Advanced Rate Limiting
- [ ] Redis Session Store
- [ ] Real-time Analytics Dashboard
- [ ] Advanced Audit Logging

### Migration Paths

- **PostgreSQL**: When user base exceeds 10,000 users
- **Redis**: For high-frequency session management
- **Microservice Splitting**: Authentication vs. User Management

---

## 🆘 Support

For issues or questions:

1. Check this documentation
2. Review GitHub Issues
3. Contact the development team
4. Create detailed bug reports with logs

Remember: This authentication service is the foundation of the Quasar ecosystem - treat it with care! 🚀

## Directory Organization

- **Test/dev scripts** (e.g., database connection tests) are in `__tests__/setup/`.
- **Production/deployment scripts** (e.g., schema switching, deployment helpers) are in `scripts/`.
- **No test/dev scripts should be in the root or scripts/ directory.**

## Database Access Pattern

- **All Prisma/database access is isolated to API routes only.**
- **Never import Prisma or Node.js built-ins in shared libraries or server components.**
- The NextAuth.js credentials provider and other server logic call internal API routes for all database operations.
- This ensures compatibility with Vercel/Next.js and prevents build errors.

## Environment Variables

- `.env.local` — For local development (never commit secrets)
- `.env.example` — Example file for reference
- **Production secrets** (e.g., `DATABASE_URL`, `AUTH_SECRET`, `RESEND_API_KEY`) must be set in the Vercel dashboard under Project Settings > Environment Variables.
- **Never commit real secrets to the repository.**

## Deployment Steps

1. **Prepare your environment:**
   - Ensure all required environment variables are set in Vercel.
   - Use the provided `scripts/deploy-production.js` to switch schemas and generate the Prisma client for production.
2. **Push to main branch:**
   - Vercel will automatically build and deploy your app.
3. **Monitor deployment:**
   - Check Vercel dashboard for build logs and deployment status.
   - Use Playwright E2E tests to verify production functionality.

## Local Development

- Use SQLite for local development (configured in `prisma/schema.prisma`).
- Use Supabase/Postgres for production (configured in `prisma/schema.prisma`).
- Use the test scripts in `__tests__/setup/` to verify your database connection before deploying.

## Best Practices

- **Keep test/dev scripts out of production builds.**
- **Document all changes and update this guide as needed.**
- **Follow the API-only database access pattern for all new features.**
- **Collaborators must read and follow this guide before deploying.**

## Troubleshooting

- If you encounter build errors related to Node.js built-ins (e.g., `child_process`, `fs`, `os`), check that all Prisma/database code is only imported in API routes.
- Use the test scripts in `__tests__/setup/` to debug connection issues locally.
- For Supabase/Postgres issues, verify credentials and project status in the Supabase dashboard.

## Contact

For deployment help or to report issues, open an issue or pull request on GitHub.
