# Microservice Authentication Integration Guide

## 🎯 Overview

This guide explains how to integrate other microservices (like `atlas.quasar.nexus`) with the Quasar Authentication service (`auth.quasar.nexus`).

## 🏗️ Architecture Pattern

We use a **Session Cookie + Internal Validation API** approach:

1. ✅ Users authenticate on `auth.quasar.nexus` (NextAuth session cookies)
2. ✅ Other microservices validate sessions via internal API calls
3. ✅ User data is cached on microservices to reduce API calls
4. ✅ CORS is configured for cross-subdomain communication

## 🔧 Integration Steps for Atlas (or any microservice)

### Step 1: Set Up Session Validation

In your Atlas microservice, create a session validation utility:

```typescript
// lib/auth-validation.ts (in Atlas microservice)

interface UserData {
  id: string;
  email: string;
  name?: string;
  role?: string;
  image?: string;
}

interface SessionValidationResponse {
  valid: boolean;
  user?: UserData;
  sessionData?: {
    expires: string;
    accessToken?: string;
  };
  cacheHint?: {
    ttl: number;
    key: string;
  };
  error?: string;
}

const AUTH_SERVICE_URL = 'https://auth.quasar.nexus';

export async function validateUserSession(
  request: Request
): Promise<SessionValidationResponse> {
  try {
    // Forward the user's cookies to the auth service
    const cookieHeader = request.headers.get('cookie');
    
    const response = await fetch(`${AUTH_SERVICE_URL}/api/internal/validate-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader || '', // Forward user's cookies
      },
      credentials: 'include', // Important for cross-origin cookies
      body: JSON.stringify({
        cookies: cookieHeader,
      }),
    });

    if (!response.ok) {
      return {
        valid: false,
        error: `Validation failed: ${response.status}`,
      };
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Session validation error:', error);
    return {
      valid: false,
      error: 'Network error during validation',
    };
  }
}
```

### Step 2: Create Authentication Middleware

```typescript
// middleware.ts (in Atlas microservice)

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { validateUserSession } from './lib/auth-validation';

export async function middleware(request: NextRequest) {
  // Only protect certain routes
  const protectedPaths = ['/dashboard', '/profile', '/admin'];
  const isProtectedRoute = protectedPaths.some(path => 
    request.nextUrl.pathname.startsWith(path)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  // Validate session with auth service
  const validation = await validateUserSession(request);

  if (!validation.valid) {
    // Redirect to auth service for login
    const redirectUrl = new URL('/signin', 'https://auth.quasar.nexus');
    redirectUrl.searchParams.set('callbackUrl', request.url);
    
    return NextResponse.redirect(redirectUrl);
  }

  // Add user data to request headers for downstream use
  const response = NextResponse.next();
  response.headers.set('x-user-id', validation.user!.id);
  response.headers.set('x-user-email', validation.user!.email);
  response.headers.set('x-user-role', validation.user!.role || 'user');

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images).*)',
  ],
};
```

### Step 3: Use Session Data in Components

```typescript
// components/UserProfile.tsx (in Atlas microservice)

import { headers } from 'next/headers';

export default function UserProfile() {
  // Get user data from middleware headers
  const headersList = headers();
  const userId = headersList.get('x-user-id');
  const userEmail = headersList.get('x-user-email');
  const userRole = headersList.get('x-user-role');

  if (!userId) {
    return <div>Not authenticated</div>;
  }

  return (
    <div className="user-profile">
      <h2>Welcome to Atlas!</h2>
      <p>Email: {userEmail}</p>
      <p>Role: {userRole}</p>
      <p>User ID: {userId}</p>
    </div>
  );
}
```

### Step 4: Implement Caching (Optional but Recommended)

```typescript
// lib/session-cache.ts (in Atlas microservice)

interface CachedSession {
  user: UserData;
  expires: number;
}

const sessionCache = new Map<string, CachedSession>();

export async function getCachedUserSession(
  request: Request
): Promise<UserData | null> {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return null;

  // Simple cache key based on cookie header
  const cacheKey = Buffer.from(cookieHeader).toString('base64').slice(0, 32);
  const cached = sessionCache.get(cacheKey);

  if (cached && cached.expires > Date.now()) {
    return cached.user;
  }

  // Cache miss - validate with auth service
  const validation = await validateUserSession(request);
  
  if (validation.valid && validation.user) {
    // Cache for 5 minutes (or use cacheHint.ttl from response)
    const ttl = validation.cacheHint?.ttl || 300;
    sessionCache.set(cacheKey, {
      user: validation.user,
      expires: Date.now() + (ttl * 1000),
    });
    
    return validation.user;
  }

  return null;
}

// Clean up expired sessions periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, session] of sessionCache.entries()) {
    if (session.expires <= now) {
      sessionCache.delete(key);
    }
  }
}, 60000); // Clean up every minute
```

---

## 🏠 Integration for Root Domain (quasar.nexus)

### For Conditional UI Elements & Homepage Features

The root domain typically doesn't need full authentication protection, but often needs to show different UI based on auth status (login/logout buttons, user menus, etc.).

### Step 1: Lightweight Auth Check Utility

```typescript
// lib/auth-check.ts (in root domain quasar.nexus)

interface AuthStatus {
  isAuthenticated: boolean;
  user?: {
    id: string;
    email: string;
    name?: string;
    role?: string;
    image?: string;
  };
}

const AUTH_SERVICE_URL = 'https://auth.quasar.nexus';

export async function checkAuthStatus(request: Request): Promise<AuthStatus> {
  try {
    const cookieHeader = request.headers.get('cookie');
    
    if (!cookieHeader) {
      return { isAuthenticated: false };
    }

    // Use the lightweight GET endpoint for simple auth checks
    const response = await fetch(`${AUTH_SERVICE_URL}/api/internal/validate-session`, {
      method: 'GET',
      headers: {
        'Cookie': cookieHeader,
      },
      credentials: 'include',
    });

    if (!response.ok) {
      return { isAuthenticated: false };
    }

    const data = await response.json();
    
    if (data.valid && data.authenticated) {
      // Get full user data if needed
      const fullValidation = await fetch(`${AUTH_SERVICE_URL}/api/internal/validate-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookieHeader,
        },
        credentials: 'include',
        body: JSON.stringify({ cookies: cookieHeader }),
      });

      if (fullValidation.ok) {
        const fullData = await fullValidation.json();
        return {
          isAuthenticated: true,
          user: fullData.user,
        };
      }
    }

    return { isAuthenticated: false };
  } catch (error) {
    console.error('Auth check error:', error);
    return { isAuthenticated: false };
  }
}
```

### Step 2: Server-Side Auth Context

```typescript
// lib/auth-context.ts (in root domain)

import { headers } from 'next/headers';
import { checkAuthStatus } from './auth-check';

export async function getServerAuthState() {
  const headersList = headers();
  const cookieHeader = headersList.get('cookie');
  
  if (!cookieHeader) {
    return { isAuthenticated: false };
  }

  // Create a mock request object for our auth check
  const mockRequest = new Request('https://quasar.nexus', {
    headers: { cookie: cookieHeader },
  });

  return await checkAuthStatus(mockRequest);
}
```

### Step 3: Conditional Navigation Component

```typescript
// components/MainNavigation.tsx (in root domain)

import Link from 'next/link';
import { getServerAuthState } from '@/lib/auth-context';

export default async function MainNavigation() {
  const authState = await getServerAuthState();

  return (
    <nav className="flex items-center justify-between p-6">
      <Link href="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-quantum-cyan to-neural-indigo">
        QUASAR NEXUS
      </Link>

      <div className="flex items-center space-x-4">
        {authState.isAuthenticated && authState.user ? (
          // Authenticated user UI
          <>
            <Link 
              href="https://atlas.quasar.nexus/dashboard"
              className="px-4 py-2 bg-gradient-to-r from-quantum-cyan to-neural-indigo text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Atlas Dashboard
            </Link>
            <div className="flex items-center space-x-2">
              {authState.user.image && (
                <img 
                  src={authState.user.image} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full"
                />
              )}
              <span className="text-sm text-gray-300">
                {authState.user.name || authState.user.email}
              </span>
            </div>
            <Link 
              href="https://auth.quasar.nexus/dashboard"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Account
            </Link>
          </>
        ) : (
          // Guest user UI
          <>
            <Link 
              href="https://auth.quasar.nexus/signin"
              className="px-4 py-2 text-white border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="https://auth.quasar.nexus/signup"
              className="px-4 py-2 bg-gradient-to-r from-quantum-cyan to-neural-indigo text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
```

### Step 4: Conditional Content Sections

```typescript
// components/HomePage.tsx (in root domain)

import { getServerAuthState } from '@/lib/auth-context';
import Link from 'next/link';

export default async function HomePage() {
  const authState = await getServerAuthState();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <main className="container mx-auto px-6 py-12">
        <section className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-quantum-cyan to-neural-indigo">
            Welcome to QUASAR NEXUS
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            The next generation microservice ecosystem for modern applications
          </p>

          {authState.isAuthenticated && authState.user ? (
            // Personalized content for authenticated users
            <div className="space-y-6">
              <p className="text-lg text-quantum-cyan">
                Welcome back, {authState.user.name || 'there'}! 👋
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  href="https://atlas.quasar.nexus/dashboard"
                  className="px-8 py-4 bg-gradient-to-r from-quantum-cyan to-neural-indigo text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
                >
                  Continue to Atlas →
                </Link>
                <Link 
                  href="https://auth.quasar.nexus/dashboard"
                  className="px-8 py-4 border border-quantum-cyan text-quantum-cyan rounded-lg hover:bg-quantum-cyan hover:text-gray-900 transition-all font-semibold"
                >
                  Manage Account
                </Link>
              </div>
            </div>
          ) : (
            // Call-to-action for guest users
            <div className="space-y-6">
              <p className="text-lg text-gray-300">
                Join thousands of developers building the future with microservices
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  href="https://auth.quasar.nexus/signup"
                  className="px-8 py-4 bg-gradient-to-r from-quantum-cyan to-neural-indigo text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
                >
                  Get Started Free →
                </Link>
                <Link 
                  href="https://auth.quasar.nexus/signin"
                  className="px-8 py-4 border border-quantum-cyan text-quantum-cyan rounded-lg hover:bg-quantum-cyan hover:text-gray-900 transition-all font-semibold"
                >
                  Sign In
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Feature sections that might vary based on auth status */}
        <section className="grid md:grid-cols-3 gap-8">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4 text-quantum-cyan">Authentication</h3>
            <p className="text-gray-300 mb-4">
              Secure, scalable authentication microservice
            </p>
            {authState.isAuthenticated ? (
              <Link href="https://auth.quasar.nexus/dashboard" className="text-quantum-cyan hover:underline">
                Manage Your Account →
              </Link>
            ) : (
              <Link href="https://auth.quasar.nexus/signup" className="text-quantum-cyan hover:underline">
                Try It Now →
              </Link>
            )}
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4 text-neural-indigo">Atlas</h3>
            <p className="text-gray-300 mb-4">
              Powerful data management and analytics
            </p>
            {authState.isAuthenticated ? (
              <Link href="https://atlas.quasar.nexus/dashboard" className="text-neural-indigo hover:underline">
                Open Atlas Dashboard →
              </Link>
            ) : (
              <Link href="https://auth.quasar.nexus/signup" className="text-neural-indigo hover:underline">
                Get Access →
              </Link>
            )}
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4 text-purple-400">More Services</h3>
            <p className="text-gray-300 mb-4">
              Additional microservices coming soon
            </p>
            <span className="text-gray-500">
              Stay tuned...
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
```

### Step 5: Client-Side Auth Hook (Optional)

```typescript
// hooks/useAuth.ts (in root domain)

'use client';

import { useState, useEffect } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  user?: {
    id: string;
    email: string;
    name?: string;
    role?: string;
  };
  loading: boolean;
}

export function useAuth(): AuthState {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    loading: true,
  });

  useEffect(() => {
    // Client-side auth check for dynamic updates
    async function checkAuth() {
      try {
        const response = await fetch('/api/auth/status', {
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setAuthState({
            isAuthenticated: data.isAuthenticated,
            user: data.user,
            loading: false,
          });
        } else {
          setAuthState({
            isAuthenticated: false,
            loading: false,
          });
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setAuthState({
          isAuthenticated: false,
          loading: false,
        });
      }
    }

    checkAuth();
  }, []);

  return authState;
}
```

### Step 6: Create Local Auth Status API (Optional)

```typescript
// app/api/auth/status/route.ts (in root domain)

import { NextRequest, NextResponse } from 'next/server';
import { checkAuthStatus } from '@/lib/auth-check';

export async function GET(request: NextRequest) {
  try {
    const authState = await checkAuthStatus(request);
    
    return NextResponse.json(authState, {
      headers: {
        'Cache-Control': 'private, max-age=60', // Cache for 1 minute
      },
    });
  } catch (error) {
    return NextResponse.json(
      { isAuthenticated: false, error: 'Auth check failed' },
      { status: 500 }
    );
  }
}
```

---

## 🔒 Security Considerations

### For Auth Service (auth.quasar.nexus):

1. ✅ **CORS is properly configured** for `*.quasar.nexus` subdomains
2. ✅ **Internal endpoints are logged** for audit purposes
3. ✅ **Rate limiting** should be added for internal validation endpoint
4. ✅ **Input validation** is implemented with Zod

### For Other Microservices (Atlas, etc.):

1. ✅ **Always use HTTPS** for internal API calls
2. ✅ **Cache session data** but respect TTL values
3. ✅ **Handle failures gracefully** - redirect to auth service on validation errors
4. ✅ **Never store sensitive data** in local caches

### For Root Domain (quasar.nexus):

1. ✅ **Lightweight checks only** - no sensitive operations
2. ✅ **Graceful degradation** - work perfectly even if auth service is down
3. ✅ **Cache responsibly** - shorter TTL for UI state
4. ✅ **No authentication barriers** - remain accessible to all users

## 🚀 Testing Your Integration

### Test from Atlas microservice:

```bash
# Test the internal validation endpoint
curl -X POST https://auth.quasar.nexus/api/internal/validate-session \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie-here" \
  -d '{"cookies": "your-cookie-header"}'
```

### Test from Root Domain:

```bash
# Test lightweight auth check
curl -X GET https://auth.quasar.nexus/api/internal/validate-session \
  -H "Cookie: your-session-cookie-here"
```

### Expected Response:

```json
{
  "valid": true,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "name": "User Name",
    "role": "user"
  },
  "sessionData": {
    "expires": "2024-01-01T00:00:00.000Z",
    "accessToken": "token-here"
  },
  "cacheHint": {
    "ttl": 300,
    "key": "user_session_user-uuid"
  }
}
```

## 🎛️ Environment Variables

### For Atlas (or other microservices):

```env
# .env.local
AUTH_SERVICE_URL=https://auth.quasar.nexus
SESSION_CACHE_TTL=300  # 5 minutes
ENABLE_SESSION_CACHE=true
```

### For Root Domain:

```env
# .env.local
AUTH_SERVICE_URL=https://auth.quasar.nexus
AUTH_CHECK_CACHE_TTL=60  # 1 minute (shorter for UI responsiveness)
ENABLE_AUTH_CHECK=true
```

## 🔄 Migration from Current Setup

If you're currently trying to use JWT tokens or other methods:

1. **Remove JWT validation logic** from Atlas
2. **Implement the session validation** as shown above
3. **Update your middleware** to use the new validation endpoint
4. **Test thoroughly** with your existing authenticated users

## 🎯 Why This Approach Is Better

### ✅ **Advantages:**

- **Simple**: Leverages existing NextAuth session cookies
- **Secure**: Centralized authentication logic
- **Scalable**: Easy to add new microservices
- **Flexible**: Easy to add new user fields or roles
- **Cached**: Reduces API calls with intelligent caching
- **UI Responsive**: Perfect for conditional rendering

### ❌ **What We Avoid:**

- **Complex JWT management** across services
- **Shared secrets** between microservices
- **Token refresh logic** in multiple places
- **Tight coupling** between services

## 🆘 Troubleshooting

### Common Issues:

1. **CORS errors**: Ensure your microservice origin is `*.quasar.nexus`
2. **Cookie issues**: Make sure to forward `Cookie` headers correctly
3. **Cache issues**: Clear cache when session validation fails
4. **Network issues**: Implement retry logic for internal API calls

### Debug Commands:

```bash
# Check if auth service is accessible from Atlas
curl -I https://auth.quasar.nexus/api/internal/validate-session

# Test CORS from Atlas origin
curl -H "Origin: https://atlas.quasar.nexus" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://auth.quasar.nexus/api/internal/validate-session

# Test CORS from root domain
curl -H "Origin: https://quasar.nexus" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://auth.quasar.nexus/api/internal/validate-session
```

---

## 📞 Next Steps

### For Atlas Microservice:
1. **Implement validation utility** in your Atlas microservice
2. **Update Atlas middleware** to use session validation
3. **Test the integration** with authenticated users
4. **Add caching** to improve performance

### For Root Domain:
1. **Implement auth check utility** for conditional UI
2. **Update navigation components** to show auth-aware content
3. **Test UI state changes** with login/logout flows
4. **Add client-side hooks** for dynamic updates (optional)

### For Both:
1. **Monitor logs** on all services for issues
2. **Set up proper caching** with appropriate TTL values
3. **Test cross-domain functionality** thoroughly
4. **Implement graceful fallbacks** for network issues

This approach will give you seamless authentication across your entire Quasar ecosystem with beautiful, responsive UI that adapts to user state! 🚀 