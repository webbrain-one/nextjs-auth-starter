# Production Deployment Guide: Vercel + Supabase

## 🚀 Complete Setup for Live Production

This guide will get your authentication microservice working on **Vercel with Supabase PostgreSQL**.

---

## **Step 1: Supabase Database Setup**

### 1.1 Get Your Supabase Connection Strings

From your Supabase dashboard:

1. Go to **Settings** → **Database**
2. Copy these connection strings:
   ```env
   # Direct connection (for migrations)
   DIRECT_URL="postgresql://postgres:[password]@[host]:5432/postgres"
   
   # Pooled connection (for app runtime)
   DATABASE_URL="postgresql://postgres:[password]@[host]:6543/postgres?pgbouncer=true"
   ```

### 1.2 Apply Production Schema

```bash
# Switch to production schema
# [2025-05-27] NOTE: Only prisma/schema.prisma is used for all environments. No copy step is needed. Set DATABASE_URL/DIRECT_URL appropriately.

# Generate client for PostgreSQL
npx prisma generate

# Apply schema to Supabase (run this locally)
npx prisma db push
```

---

## **Step 2: Vercel Environment Variables**

In your **Vercel Dashboard** → **Project Settings** → **Environment Variables**, add:

### Core Authentication
```env
# NextAuth Configuration
NEXTAUTH_URL=https://auth.quasar.nexus
AUTH_SECRET=your-super-secure-production-secret-32-chars-min
NEXTAUTH_SECRET=your-super-secure-production-secret-32-chars-min

# Database (from Supabase)
DATABASE_URL=postgresql://postgres:[password]@[host]:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres:[password]@[host]:5432/postgres
```

### Email Service (Resend)
```env
RESEND_API_KEY=re_your_production_resend_api_key
```

### OAuth (Optional - currently commented out)
```env
AUTH_GITHUB_ID=your_production_github_id
AUTH_GITHUB_SECRET=your_production_github_secret
AUTH_GOOGLE_ID=your_production_google_id
AUTH_GOOGLE_SECRET=your_production_google_secret
```

---

## **Step 3: Deploy to Vercel**

### 3.1 Deploy via Git
```bash
# Commit all changes
git add .
git commit -m "Production ready with Supabase"
git push origin main
```

### 3.2 Or Deploy via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

---

## **Step 4: Test Production Deployment**

### 4.1 Test Registration API
```bash
curl -X POST https://auth.quasar.nexus/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Production Test",
    "email": "your-real-email@gmail.com",
    "password": "ProductionTest123!",
    "acceptedTerms": true
  }'
```

### 4.2 Expected Response
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid-here",
    "email": "your-real-email@gmail.com",
    "name": "Production Test",
    "role": "user"
  }
}
```

### 4.3 Check Supabase Database
1. Go to Supabase Dashboard → **Table Editor**
2. Check the `User` table
3. Verify your user was created with `verified: false`

---

## **Step 5: Test Email Verification**

### 5.1 Check Your Email
- You should receive welcome and verification emails
- Click the verification link

### 5.2 Verify Database Update
- Check Supabase: user should now have `verified: true`

---

## **Step 6: Test Complete Auth Flow**

### 6.1 Test Sign-In
```bash
curl -X POST https://auth.quasar.nexus/api/auth/credentials-auth \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "your-real-email@gmail.com",
    "password": "ProductionTest123!"
  }'
```

### 6.2 Test Password Reset
```bash
curl -X POST https://auth.quasar.nexus/api/auth/reset-password \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "your-real-email@gmail.com"
  }'
```

---

## **Troubleshooting Common Issues**

### Database Connection Issues

**Problem**: `Database connection failed`
**Solution**:
1. Verify `DATABASE_URL` and `DIRECT_URL` are correct
2. Check Supabase project is not paused
3. Ensure IP restrictions allow Vercel

### Schema Issues

**Problem**: `Table does not exist`
**Solution**:
```bash
# Re-apply schema to Supabase
npx prisma db push --force-reset
```

### Environment Variable Issues

**Problem**: `Missing environment variables`
**Solution**:
1. Double-check all variables in Vercel dashboard
2. Redeploy after adding variables
3. Check variable names match exactly

### Email Issues

**Problem**: Emails not sending in production
**Solution**:
1. Verify `RESEND_API_KEY` is production key
2. Ensure domain is verified in Resend
3. Check email addresses are real (not @example.com)

---

## **Production Checklist**

- [ ] Supabase database created and accessible
- [ ] Production schema applied (`verified` field included)
- [ ] All environment variables set in Vercel
- [ ] `NEXTAUTH_URL` points to production domain
- [ ] `AUTH_SECRET` is secure (32+ characters)
- [ ] Resend API key is production-ready
- [ ] Domain verified in Resend (if using custom domain)
- [ ] Test registration works end-to-end
- [ ] Test email verification works
- [ ] Test sign-in works
- [ ] Test password reset works

---

## **Quick Commands Reference**

```bash
# Switch to production schema
# [2025-05-27] NOTE: Only prisma/schema.prisma is used for all environments. No copy step is needed. Set DATABASE_URL/DIRECT_URL appropriately.

# Apply to Supabase
npx prisma db push

# Deploy to Vercel
vercel --prod

# Test production registration
curl -X POST https://auth.quasar.nexus/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"real@email.com","password":"Test123!","acceptedTerms":true}'
```

---

**🎯 This guide will get your authentication working on live production!** 