# SQLite Complete Guide for Quasar Authentication Service

## 🗄️ SQLite Overview

SQLite is a **perfect choice** for your authentication microservice when deploying to traditional servers or for local development! It's the most widely deployed database engine in the world, powering billions of devices. Here's why it's ideal for Quasar in non-serverless environments:

### ✅ Why SQLite is Perfect for Authentication
- **Zero Configuration**: No server setup, no credentials, no external dependencies
- **ACID Compliant**: Full transaction support, data integrity guaranteed
- **Production Ready**: Used by Apple, Google, Microsoft in production systems
- **High Performance**: Often faster than client-server databases for typical workloads
- **Reliable**: Extensively tested, stable, and battle-tested

> **⚠️ IMPORTANT SERVERLESS DEPLOYMENT DISCLAIMER**
> 
> **SQLite CANNOT be used for live deployment on serverless platforms** such as Vercel, Netlify, AWS Lambda, or similar hosting environments. This is because:
> 
> - **No Persistent File System**: Serverless functions have ephemeral storage that resets between deployments
> - **Read-Only File System**: Most serverless platforms provide read-only access to the file system
> - **Stateless Nature**: Each function invocation runs independently without shared state
> 
> **SQLite is ONLY suitable for:**
> - ✅ Local development and testing
> - ✅ Traditional server deployments (VPS, dedicated servers)
> - ✅ Containerized deployments with persistent volumes
> 
> **For serverless deployment, you MUST use:**
> - 🐘 PostgreSQL (recommended - see our [PostgreSQL guide](./POSTGRES_GUIDE.md))
> - 🗄️ MySQL/MariaDB
> - ☁️ Managed database services (Supabase, PlanetScale, Neon, etc.)
> 
> This guide is preserved for local development and traditional server deployments.

## 🗄️ SQLite Overview

SQLite is a **perfect choice** for your authentication microservice when deploying to traditional servers or for local development! It's the most widely deployed database engine in the world, powering billions of devices. Here's why it's ideal for Quasar in non-serverless environments:

### ✅ Why SQLite is Perfect for Authentication
- **Zero Configuration**: No server setup, no credentials, no external dependencies
- **ACID Compliant**: Full transaction support, data integrity guaranteed
- **Production Ready**: Used by Apple, Google, Microsoft in production systems
- **High Performance**: Often faster than client-server databases for typical workloads
- **Reliable**: Extensively tested, stable, and battle-tested

## 📊 SQLite Capacity & Limits

### Database Size Limits
- **Maximum Database Size**: 281 TB (terabytes!)
- **Maximum Row Size**: 1 GB per row
- **Maximum Table Size**: 268 GB
- **Maximum Number of Tables**: 2,147,483,647 tables
- **Maximum Index Size**: 268 GB

### User Capacity Estimates

For your authentication service:

```
User Data Structure (per user):
├── Basic Info: ~200 bytes (id, name, email, password hash, role)
├── Timestamps: ~50 bytes (created, updated, lastActive)
├── Audit Logs: ~100 bytes per login (average 10 logs/user)
└── Total per user: ~1,250 bytes

Capacity Projections:
├── 10,000 users = ~12.5 MB
├── 100,000 users = ~125 MB
├── 1,000,000 users = ~1.25 GB
├── 10,000,000 users = ~12.5 GB
└── 100,000,000 users = ~125 GB
```

### Message Storage Capacity

If you add user messages (chat logs, etc.):

```
Message Structure:
├── Message ID: 36 bytes (UUID)
├── User ID: 36 bytes
├── Content: 500 bytes average
├── Timestamp: 8 bytes
├── Metadata: 100 bytes
└── Total per message: ~680 bytes

Message Capacity:
├── 1M messages = ~680 MB
├── 10M messages = ~6.8 GB
├── 100M messages = ~68 GB
├── 1B messages = ~680 GB
```

## 🔍 Accessing Your SQLite Database

### Method 1: Prisma Studio (Recommended)
```bash
# Start Prisma Studio (beautiful web interface)
pnpm prisma studio

# Opens at http://localhost:5555
# Browse tables, edit data, run queries visually
```

### Method 2: SQLite Command Line
```bash
# Install SQLite CLI
# macOS: brew install sqlite
# Ubuntu: apt install sqlite3

# Open your database
sqlite3 dev.db

# Common commands:
.tables                    # List all tables
.schema User              # Show User table structure
SELECT * FROM User;       # View all users
SELECT COUNT(*) FROM User; # Count total users
.quit                     # Exit
```

### Method 3: Database GUI Tools
Popular options:
- **DB Browser for SQLite** (Free, cross-platform)
- **TablePlus** (Premium, beautiful interface)
- **DataGrip** (JetBrains, full-featured)
- **DBeaver** (Free, powerful)

### Method 4: Programmatic Access
```typescript
// Direct SQLite access in your app
import Database from 'better-sqlite3';

const db = new Database('dev.db');
const users = db.prepare('SELECT * FROM User').all();
console.log(`Total users: ${users.length}`);
```

## 🔒 SQLite Security

### Is SQLite Secure? YES! 

SQLite is **extremely secure** when properly configured:

### Built-in Security Features
- **ACID Transactions**: Data integrity guaranteed
- **WAL Mode**: Write-Ahead Logging for concurrent access
- **Journal Mode**: Automatic crash recovery
- **Pragma Security**: Configurable security settings

### Your Implementation Security
```typescript
// Your current setup includes:
✅ bcrypt password hashing (12 salt rounds)
✅ Prisma ORM (prevents SQL injection)
✅ Input validation with Zod
✅ JWT tokens with expiration
✅ CORS protection
✅ Audit logging
✅ Environment variable protection
```

### Additional Security Measures
```bash
# File permissions (Linux/macOS)
chmod 600 production.db  # Read/write owner only

# Backup encryption
gpg -c backup-20241201.db  # Encrypt backups

# Database integrity check
sqlite3 production.db "PRAGMA integrity_check;"
```

### Security Best Practices
- ✅ **File-level encryption** at rest (OS/disk level)
- ✅ **Regular backups** with encryption
- ✅ **Access control** via file permissions
- ✅ **Network security** (HTTPS, CORS)
- ✅ **Application-level security** (your auth layer)

## 📈 When to Migrate to PostgreSQL

### Migration Timeline Recommendations

#### **Stay with SQLite**: 0 - 10,000 users
```
Perfect for SQLite:
├── Database size: < 15 MB
├── Concurrent users: < 100 simultaneous
├── Daily requests: < 10,000
├── Backup time: < 1 second
└── Zero operational overhead
```

#### **Consider Migration**: 10,000 - 100,000 users
```
SQLite still works, but evaluate:
├── Database size: 15 MB - 150 MB
├── Concurrent users: 100 - 500 simultaneous
├── Daily requests: 10,000 - 100,000
├── Backup time: < 10 seconds
└── Performance monitoring needed
```

#### **Plan Migration**: 100,000+ users
```
PostgreSQL benefits:
├── Better concurrent write performance
├── Advanced indexing options
├── Connection pooling
├── Replication & clustering
├── Advanced monitoring tools
└── Horizontal scaling options
```

### Migration Triggers (Any of these = time to migrate)

1. **Performance Issues**
   - Write operations taking > 100ms consistently
   - Lock contention during peak usage
   - Memory usage > 1GB for database operations

2. **Operational Requirements**
   - Need for read replicas
   - Requirement for real-time analytics
   - Multi-region deployment needs
   - Advanced backup/recovery requirements

3. **Scale Indicators**
   - > 500 concurrent active sessions
   - > 1000 requests/minute to auth service
   - Database file > 1GB
   - Complex queries requiring advanced indexes

## 🚀 Scaling SQLite (Before Migration)

### Performance Optimizations

```typescript
// Optimize Prisma for SQLite
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
  previewFeatures = ["driverAdapters"]
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

### SQLite Configuration
```sql
-- Optimize SQLite settings
PRAGMA journal_mode = WAL;           -- Better concurrency
PRAGMA synchronous = NORMAL;         -- Good balance of safety/speed
PRAGMA cache_size = 1000000;         -- 1GB cache
PRAGMA temp_store = memory;          -- Fast temporary storage
PRAGMA mmap_size = 268435456;        -- 256MB memory mapped I/O
```

### Monitoring & Alerting
```typescript
// Add to your monitoring
export async function getDatabaseStats() {
  const stats = await prisma.$queryRaw`
    SELECT 
      COUNT(*) as total_users,
      (SELECT COUNT(*) FROM AuditLog) as total_logs,
      (SELECT COUNT(*) FROM PasswordResetToken) as active_tokens
    FROM User
  `;
  
  return stats;
}
```

## 📋 Migration Planning Checklist

### When You Reach Migration Time

#### Phase 1: Preparation (1-2 weeks before)
- [ ] Set up PostgreSQL development environment
- [ ] Update Prisma schema for PostgreSQL
- [ ] Test data migration scripts
- [ ] Performance benchmark both databases
- [ ] Update deployment scripts

#### Phase 2: Migration (Maintenance window)
- [ ] Export SQLite data
- [ ] Import to PostgreSQL
- [ ] Update environment variables
- [ ] Deploy updated application
- [ ] Verify all functionality
- [ ] Monitor performance

#### Phase 3: Optimization (1-2 weeks after)
- [ ] Add PostgreSQL-specific indexes
- [ ] Configure connection pooling
- [ ] Set up monitoring dashboards
- [ ] Implement backup strategies
- [ ] Performance tuning

## 💡 Pro Tips for SQLite Success

### Development Workflow
```bash
# Daily backup routine
#!/bin/bash
DATE=$(date +%Y%m%d)
cp production.db "backups/backup-$DATE.db"
gzip "backups/backup-$DATE.db"

# Keep only last 30 days
find backups/ -name "*.gz" -mtime +30 -delete
```

### Monitoring Scripts
```typescript
// Check database health
export async function healthCheck() {
  try {
    await prisma.user.findFirst();
    return { status: 'healthy', timestamp: new Date() };
  } catch (error) {
    return { status: 'error', error: error.message };
  }
}
```

### Performance Monitoring
```typescript
// Track query performance
const queryTime = performance.now();
const result = await prisma.user.findMany();
const duration = performance.now() - queryTime;

if (duration > 100) {
  console.warn(`Slow query detected: ${duration}ms`);
}
```

## 🎯 Bottom Line for Quasar

**SQLite will serve you perfectly for the next 2-3 years!** Here's why:

1. **Healthcare Focus**: You're building medical AI, not a social media platform
2. **Quality over Quantity**: Medical applications prioritize accuracy over scale
3. **Operational Simplicity**: Zero database management overhead
4. **Cost Efficiency**: No database hosting costs
5. **Performance**: SQLite is often faster for your use case
6. **Reliability**: No network dependencies, no connection issues

### Your Roadmap
```
Year 1: 1,000 - 10,000 users (SQLite perfect)
Year 2: 10,000 - 50,000 users (SQLite still excellent)  
Year 3: 50,000 - 100,000 users (Evaluate PostgreSQL)
Year 4+: 100,000+ users (Migrate to PostgreSQL)
```

**You're building something that will change the world - focus on the medical AI, not database complexity!** 🚀✨

SQLite gives you the freedom to concentrate on what matters: **saving lives through technology**. 💚 

# SQLite Local Development Guide

## Overview

This guide explains how to use SQLite for local development with the Quasar Authentication Microservice. It also covers best practices for test scripts and database access patterns.

---

## Directory Organization

- **Test/dev scripts** (e.g., database connection tests) are in `__tests__/setup/`.
- **Production/deployment scripts** are in `scripts/`.
- **No test/dev scripts should be in the root or scripts/ directory.**

---

## Local Development with SQLite

- The default `prisma/schema.prisma` is configured for SQLite.
- Run `npx prisma migrate dev` to set up your local database.
- Use the test scripts in `__tests__/setup/` to verify your local database connection.

---

## Database Access Pattern

- **All database access (Prisma) is isolated to API routes only.**
- **Never import Prisma or Node.js built-ins in shared libraries or server components.**
- This ensures your local development environment matches production best practices and avoids build errors.

---

## Best Practices

- Keep your `.env.local` file up to date with your local SQLite configuration.
- Use the provided test scripts in `__tests__/setup/` to debug connection issues.
- Document any changes to your local setup in this guide.

---

## Troubleshooting

- If you encounter issues connecting to SQLite, check your `prisma/schema.prisma` and `.env.local` files.
- Use the test scripts in `__tests__/setup/` to verify your setup.
- For further help, open an issue or pull request. 