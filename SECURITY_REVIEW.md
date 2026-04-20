# Security Review: todo-sdd-bmad Application

**Date**: April 20, 2026  
**Scope**: Full codebase security assessment  
**Focus**: XSS, injection attacks, input validation, data exposure, authentication/authorization

---

## Executive Summary

The application demonstrates **good foundational security practices** with proper input validation and protection against common web vulnerabilities. However, it has **critical gaps** in areas not yet required by the current single-user scope (authentication, CORS, security headers).

**Overall Security Posture**: ⚠️ **ACCEPTABLE FOR SINGLE-USER LOCAL DEPLOYMENT** | ❌ **NOT PRODUCTION-READY FOR MULTI-USER OR PUBLIC ACCESS**

---

## 1. CRITICAL ISSUES (Must Fix Before Production)

### 1.1 ❌ No Authentication / Authorization
**Severity**: 🔴 **CRITICAL**  
**Location**: Global (all API routes)  
**Status**: By design (single-user app per PRD)  

**Issue**:
- All API endpoints (`GET /api/todos`, `POST /api/todos`, `PUT /api/todos/[id]`, `DELETE /api/todos/[id]`) are **publicly accessible** with no authentication mechanism.
- No NextAuth.js, Passport, or session management.
- No user identity verification.

**Risk**:
- Any client with network access can read, create, update, and delete all todos.
- Suitable only for **single-user local deployment**. Unsuitable for multi-user systems, public internet, or shared networks.

**Recommendation**:
```typescript
// If multi-user access is added in future:
// 1. Add NextAuth.js authentication
// 2. Create user table in Prisma schema
// 3. Add middleware to verify session on all API routes
// 4. Scope todos to authenticated user (WHERE userId = currentUser.id)
```

---

### 1.2 ❌ No CORS Configuration
**Severity**: 🔴 **CRITICAL** (if cross-origin requests needed)  
**Location**: Global (Next.js app)  
**Status**: Not configured  

**Issue**:
- No `middleware.ts` file exists to set CORS headers.
- No Cross-Origin Resource Sharing configuration in Next.js.
- Browser will **block cross-origin requests** from other domains (expected behavior, but needs explicit configuration if intentional).

**Risk**:
- If frontend is deployed on different domain than API, cross-origin requests will fail.
- If CORS is "fixed" without proper validation, opens app to cross-origin attacks.

**Example of what happens**:
```javascript
// From https://example.com, calling API on different domain
fetch('http://localhost:3000/api/todos')
  .then(r => r.json())
  .catch(e => console.log('CORS error')); // Blocked by browser
```

**Recommendation**:
```typescript
// Create src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Only allow requests from trusted origins
  const origin = request.headers.get('origin');
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
  
  if (allowedOrigins.includes(origin || '')) {
    response.headers.set('Access-Control-Allow-Origin', origin || '');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  
  return response;
}

export const config = { matcher: '/api/:path*' };
```

---

### 1.3 ❌ No Security Headers
**Severity**: 🔴 **CRITICAL**  
**Location**: Global (Next.js app)  
**Status**: Missing  

**Missing Headers**:
| Header | Purpose | Current |
|--------|---------|---------|
| `Content-Security-Policy` | Prevents XSS, clickjacking | ❌ Missing |
| `X-Frame-Options` | Prevents clickjacking | ❌ Missing |
| `X-Content-Type-Options` | Prevents MIME type sniffing | ❌ Missing |
| `Referrer-Policy` | Controls referrer leakage | ❌ Missing |
| `Strict-Transport-Security` | Forces HTTPS | ❌ Missing (local dev only, but should be in prod config) |
| `Permissions-Policy` | Controls browser features | ❌ Missing |

**Risk**:
- Clickjacking attacks (attacker embeds app in hidden iframe).
- MIME-type sniffing vulnerabilities.
- Overly permissive CSP (if not set, defaults to allow all).

**Recommendation**:
```typescript
// Add to src/middleware.ts or next.config.ts async headers
export async function headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY', // or 'SAMEORIGIN' if frame embedding is needed
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-no-referrer',
        },
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' http://localhost:3000;",
        },
      ],
    },
  ];
}
```

---

## 2. HIGH-SEVERITY ISSUES

### 2.1 ⚠️ Error Details Leaked in API Responses
**Severity**: 🟠 **HIGH**  
**Location**: [src/app/api/todos/route.ts](src/app/api/todos/route.ts#L30), [src/app/api/todos/[id]/route.ts](src/app/api/todos/[id]/route.ts#L100)  
**Status**: Partially exposed  

**Issue**:
```typescript
// CURRENT CODE (src/app/api/todos/route.ts line 30-32)
catch (error) {
  console.error('Error fetching todos:', error);
  const errorMessage = error instanceof Error ? error.message : 'Failed to fetch todos';
  return NextResponse.json(
    errorResponse('FETCH_ERROR', 'Failed to fetch todos', {
      cause: errorMessage,  // ⚠️ EXPOSED
    }),
    { status: 500 }
  );
}
```

**Risk**:
- Detailed error messages reveal internal implementation details (e.g., database structure, file paths, Prisma ORM errors).
- Attackers can use this information to craft targeted attacks.
- Example: `cause: "Unique constraint failed on the fields: (title)"` reveals database schema.

**Recommendation**:
```typescript
catch (error) {
  console.error('Error fetching todos:', error);
  
  // Log full error for debugging only
  if (process.env.NODE_ENV === 'development') {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch todos';
    return NextResponse.json(
      errorResponse('FETCH_ERROR', 'Failed to fetch todos', {
        cause: errorMessage, // Only in development
      }),
      { status: 500 }
    );
  }
  
  // Production: generic error only
  return NextResponse.json(
    errorResponse('FETCH_ERROR', 'Failed to fetch todos'),
    { status: 500 }
  );
}
```

---

### 2.2 ⚠️ Prisma Logging in Development
**Severity**: 🟠 **HIGH** (information disclosure)  
**Location**: [src/lib/prisma.ts](src/lib/prisma.ts#L11-14)  
**Status**: Configured but logged to console  

**Issue**:
```typescript
// CURRENT CODE
const createPrismaClient = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']  // ⚠️ Logs all SQL queries
      : ['error'],
  });
};
```

**Risk**:
- Full SQL queries are logged to console in development, revealing database structure.
- Logs may contain sensitive data (user input, timestamps, computed values).
- If logs are accidentally captured in screenshots, CI/CD logs, or monitoring, data is exposed.

**Recommendation**:
```typescript
const createPrismaClient = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['warn'] // Logs only warnings, not all queries
      : ['error'],
    // Alternative: Use middleware for controlled logging
  });
};

// OR: Use PrismaClient middleware to sanitize logs
const prisma = new PrismaClient();
prisma.$use(async (params, next) => {
  const result = await next(params);
  // Log sanitized version without input data
  if (process.env.DEBUG_QUERIES) {
    console.log(`[${params.model}] ${params.action}`);
  }
  return result;
});
```

---

### 2.3 ⚠️ No Rate Limiting on API Endpoints
**Severity**: 🟠 **HIGH** (DOS vulnerability)  
**Location**: All API routes  
**Status**: Not implemented  

**Issue**:
- No rate limiting mechanism prevents abuse.
- Attacker can spam requests: `POST /api/todos` in a loop creates unlimited todos.
- Attacker can execute denial-of-service (DOS) attack by exhausting database or server resources.

**Risk**:
- Database table could be filled with garbage data.
- Server CPU/memory exhaustion.
- Legitimate users locked out.

**Recommendation**:
```bash
npm install ratelimit
```

```typescript
// Create src/lib/rateLimit.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

export const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'), // 10 requests per minute
});

// Use in API routes
export async function POST(request: NextRequest) {
  const { success } = await ratelimit.limit('api-create-todo');
  if (!success) {
    return NextResponse.json(
      errorResponse('RATE_LIMIT', 'Too many requests'),
      { status: 429 }
    );
  }
  // ... rest of handler
}
```

---

## 3. MEDIUM-SEVERITY ISSUES

### 3.1 ⚠️ No CSRF Protection
**Severity**: 🟡 **MEDIUM**  
**Location**: All POST, PUT, DELETE routes  
**Status**: Not implemented  

**Issue**:
- No CSRF (Cross-Site Request Forgery) token validation.
- Attacker can craft malicious HTML that tricks user into making unwanted requests.

**Example Attack**:
```html
<!-- Attacker's website -->
<img src="http://localhost:3000/api/todos/1?_method=DELETE" />
<!-- If user visits this page and is logged in, their first todo gets deleted -->
```

**Risk**:
- Low for **local-only** single-user apps (no authentication = no identity to forge).
- High if authentication is added later without CSRF protection.

**Recommendation** (implement when multi-user):
```typescript
// Use next-csrf for CSRF protection
// See: https://github.com/Rezyl/next-csrf
```

---

### 3.2 ⚠️ Overly Permissive TypeScript Configuration
**Severity**: 🟡 **MEDIUM**  
**Location**: [tsconfig.json](tsconfig.json)  
**Status**: Not checked (standard Next.js config)  

**Recommendation**: Verify `"strict": true` is enabled:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "strictNullChecks": true,
    "strictPropertyInitialization": true,
    "strictBindCallApply": true,
    "strictFunctionTypes": true,
    "alwaysStrict": true
  }
}
```

---

### 3.3 ⚠️ Console.error Logs in Production
**Severity**: 🟡 **MEDIUM** (information disclosure)  
**Location**: [src/app/api/todos/route.ts](src/app/api/todos/route.ts), [src/app/api/todos/[id]/route.ts](src/app/api/todos/[id]/route.ts)  
**Status**: All error handlers log to console  

**Issue**:
```typescript
console.error('Error fetching todos:', error);
```

**Risk**:
- Logs accumulate in server logs, potentially exposing sensitive information.
- Cloud logs (CloudWatch, Datadog, etc.) may be breached, leaking error details.

**Recommendation**:
```typescript
// Use proper logging service
import { logger } from '@/lib/logger';

catch (error) {
  logger.error('Failed to fetch todos', { error, timestamp: new Date() });
  // Don't expose details to client
}
```

---

## 4. LOW-SEVERITY RECOMMENDATIONS

### 4.1 Add Input Sanitization for Defense-in-Depth
**Severity**: 🟢 **LOW** (React already escapes)  
**Location**: [src/features/todos/TaskCaptureInput.tsx](src/features/todos/TaskCaptureInput.tsx)  
**Status**: Not needed, but good practice  

**Current**: React auto-escapes text content, so `<img src=x onerror=alert(1)>` is safe.  
**Recommendation**: Add sanitization library for explicit safety:
```bash
npm install sanitize-html
```

```typescript
import sanitizeHtml from 'sanitize-html';

const sanitizedTitle = sanitizeHtml(title, {
  allowedTags: [],
  allowedAttributes: {},
});
```

---

### 4.2 Missing `.env.local` in `.gitignore`
**Severity**: 🟢 **LOW**  
**Location**: .gitignore  
**Status**: Check if present  

**Recommendation**: Ensure `.env.local` is in `.gitignore` to prevent committing secrets:
```gitignore
.env.local
.env.*.local
```

---

### 4.3 Add Content-Disposition Header to Prevent Data Leakage
**Severity**: 🟢 **LOW**  
**Location**: Middleware (missing)  
**Status**: Not configured  

**Recommendation**: Prevent browsers from opening JSON responses as downloadable files:
```typescript
// src/middleware.ts
response.headers.set('Content-Disposition', 'attachment; filename="data.json"');
```

---

### 4.4 Consider Adding Helmet.js for Additional Headers
**Severity**: 🟢 **LOW** (nice-to-have)  
**Location**: Next.js config  
**Status**: Not implemented  

**Recommendation**:
```bash
npm install helmet
```

```typescript
import helmet from 'helmet';

// In next.config.ts or middleware
```

---

## 5. SECURITY STRENGTHS ✅

### 5.1 ✅ Excellent Input Validation with Zod
**Location**: [src/app/api/todos/route.ts](src/app/api/todos/route.ts#L7-16)  
**Status**: Properly implemented  

```typescript
const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Task title cannot be empty')
    .max(200, 'Task title must be 200 characters or less')
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, 'Task title cannot be empty or whitespace only'),
});
```

**Why This Is Good**:
- Type-safe validation.
- Clear error messages.
- Whitespace trimming prevents bypass.
- Length constraints prevent buffer overflow or DOS attacks.

---

### 5.2 ✅ Protected Against SQL Injection via Prisma ORM
**Location**: [src/lib/todoRepository.ts](src/lib/todoRepository.ts)  
**Status**: Safe (Prisma parameterizes queries automatically)  

```typescript
// SAFE: Prisma uses parameterized queries
await prisma.todo.update({
  where: { id }, // id is never interpolated into SQL
  data: { completed },
});
```

**Why This Is Good**:
- No raw SQL queries.
- Prisma escapes all parameters.
- Impossible to inject SQL.

---

### 5.3 ✅ Protected Against XSS via React's Built-in Escaping
**Location**: [src/features/todos/TodoItem.tsx](src/features/todos/TodoItem.tsx)  
**Status**: Safe (React escapes by default)  

```typescript
// SAFE: React auto-escapes text content
<p>{todo.title}</p>
```

**Example**:
If `todo.title = "<img src=x onerror=alert(1)>"`, React renders:
```html
<p>&lt;img src=x onerror=alert(1)&gt;</p>
```

**Why This Is Good**:
- No dangerous methods like `dangerouslySetInnerHTML` used.
- All content is text (not HTML).
- XSS vectors neutralized.

---

### 5.4 ✅ Type-Safe ID Validation
**Location**: [src/app/api/todos/[id]/route.ts](src/app/api/todos/[id]/route.ts#L17-22)  
**Status**: Properly implemented  

```typescript
const todoId = parseInt(id, 10);
if (isNaN(todoId)) {
  return NextResponse.json(
    errorResponse('INVALID_ID', 'Todo ID must be a valid number'),
    { status: 400 }
  );
}
```

**Why This Is Good**:
- Prevents path traversal attacks.
- Validates ID format before database query.
- Returns clear error on invalid input.

---

### 5.5 ✅ Existence Checks Before Modification
**Location**: [src/app/api/todos/[id]/route.ts](src/app/api/todos/[id]/route.ts#L25-30)  
**Status**: Properly implemented  

```typescript
const existingTodo = await todoRepository.findById(todoId);
if (!existingTodo) {
  return NextResponse.json(
    errorResponse('NOT_FOUND', 'Todo not found'),
    { status: 404 }
  );
}
```

**Why This Is Good**:
- Prevents race conditions.
- Prevents updating/deleting non-existent resources (information leak mitigation).
- Returns appropriate HTTP 404 status.

---

### 5.6 ✅ Centralized Error Response Format
**Location**: [src/lib/apiResponse.ts](src/lib/apiResponse.ts)  
**Status**: Good pattern  

```typescript
export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiResponse<never> {
  return { error: { code, message, details } };
}
```

**Why This Is Good**:
- Consistent error structure across all endpoints.
- Easier to audit for information leakage.
- Easy to control what details are exposed.

---

## 6. RECOMMENDED SECURITY CHECKLIST

- [ ] **Implement authentication** (NextAuth.js) if multi-user access is planned
- [ ] **Add CORS middleware** with explicit allowed origins
- [ ] **Set security headers** (CSP, X-Frame-Options, X-Content-Type-Options, etc.)
- [ ] **Implement rate limiting** to prevent DOS attacks
- [ ] **Stop leaking error details** in production (remove `details` from error responses in prod)
- [ ] **Disable Prisma query logging** in production (set `log: []`)
- [ ] **Use proper logging service** (e.g., Winston, Pino) instead of console.error
- [ ] **Add CSRF protection** if mutation endpoints are added
- [ ] **Run security scan** with `npm audit`
- [ ] **Set up Content-Disposition headers** to prevent file download prompts
- [ ] **Enable TypeScript strict mode** (verify in tsconfig.json)
- [ ] **Add Subresource Integrity (SRI)** for external font loading (next/font already does this)
- [ ] **Rotate secrets regularly** if using API keys or auth tokens
- [ ] **Add security tests** to E2E suite to verify headers and CORS behavior

---

## 7. RUNNING SECURITY CHECKS

### Check for Known Vulnerabilities
```bash
npm audit
npm audit fix
```

### Run ESLint with Security Plugin
```bash
npm install --save-dev eslint-plugin-security
# Add to eslint.config.mjs:
# import security from 'eslint-plugin-security'
# plugins: [security]
```

### Type Safety Check
```bash
npx tsc --noEmit --strict
```

### Dependency Update Check
```bash
npm outdated
```

---

## 8. DEPLOYMENT RECOMMENDATIONS

### For Local/Development:
✅ Current setup is acceptable.

### For Staging/Production:
- [ ] Move to HTTPS only (set `Strict-Transport-Security` header)
- [ ] Configure environment-specific `.env.production`
- [ ] Implement proper database access controls (not SQLite file on disk)
- [ ] Add Web Application Firewall (WAF) if public-facing
- [ ] Use managed database service (e.g., AWS RDS) instead of local SQLite
- [ ] Implement comprehensive logging and monitoring
- [ ] Set up automated security scanning in CI/CD pipeline
- [ ] Perform penetration testing before public launch

---

## 9. REFERENCES

- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [Content Security Policy Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [Next.js Security Best Practices](https://nextjs.org/docs/going-to-production/security-checklist)
- [Zod Documentation](https://zod.dev/)
- [Prisma ORM Security](https://www.prisma.io/docs/concepts/database-connectors/postgresql#security)
- [React XSS Protection](https://react.dev/learn/security)

---

**Review Completed**: April 20, 2026  
**Next Review**: After authentication implementation or before public deployment
