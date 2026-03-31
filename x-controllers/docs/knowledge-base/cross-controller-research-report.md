# Cross-Controller Patterns Research Report
## Server-to-Client Data Passing Best Practices (2024)

### Executive Summary

This comprehensive report analyzes modern patterns for passing server-side data to client-side JavaScript, focusing on three critical aspects: **observability** (transparent, debuggable data flow), **explainability** (clear, maintainable mechanisms), and **security** (XSS prevention, injection attack mitigation, and data leakage prevention).

The research reveals that while multiple patterns exist, the industry is converging on several best practices:
- **Security-first approach** with proper Content Security Policy (CSP) implementation
- **Framework-specific solutions** that handle complexity transparently
- **JSON encoding with proper sanitization** for data safety
- **Observability through browser developer tools** and structured logging

---

## Table of Contents
1. [Data Passing Patterns Overview](#data-passing-patterns-overview)
2. [Security Best Practices](#security-best-practices)
3. [Framework-Specific Approaches](#framework-specific-approaches)
4. [Observability and Debugging](#observability-and-debugging)
5. [Performance Considerations](#performance-considerations)
6. [Recommendations by Use Case](#recommendations-by-use-case)

---

## Data Passing Patterns Overview

### 1. Data Attributes Pattern

**Implementation:**
```html
<div id="app"
     data-user='{"id":123,"name":"John Doe"}'
     data-config='{"apiUrl":"https://api.example.com"}'>
</div>
```

```javascript
// Accessing via dataset API
const element = document.getElementById('app');
const user = JSON.parse(element.dataset.user);
const config = JSON.parse(element.dataset.config);
```

**Pros:**
- ✅ Clean separation of data from behavior
- ✅ Works with CSP without nonces
- ✅ Easy to debug in DOM inspector
- ✅ Accessible via standard dataset API
- ✅ No inline script execution

**Cons:**
- ❌ Limited by attribute size constraints
- ❌ Requires DOM element as data container
- ❌ Must properly escape quotes in JSON
- ❌ Data visible in page source

**Security Considerations:**
- HTML-encode all data before placing in attributes
- Use proper JSON encoding to prevent injection
- Validate data structure after parsing

---

### 2. Inline Script Tag with JSON

**Implementation:**
```html
<script type="application/json" id="server-data">
{
  "user": {"id": 123, "name": "John Doe"},
  "config": {"apiUrl": "https://api.example.com"}
}
</script>
```

```javascript
// Accessing the data
const serverData = JSON.parse(
  document.getElementById('server-data').textContent
);
```

**Pros:**
- ✅ No size limitations
- ✅ Clean JSON format
- ✅ CSP-friendly (non-executable)
- ✅ Good performance for large datasets (≥10KB)
- ✅ Easy to validate structure

**Cons:**
- ❌ Requires DOM query to access
- ❌ Data visible in page source
- ❌ Must handle `</script>` escaping

**Security Considerations:**
- Replace `<` with `\u003C` to prevent script tag injection
- Use `type="application/json"` to prevent execution
- Server-side JSON encoding with `JSON_HEX_TAG` flag (PHP) or equivalent

---

### 3. Window Global with Inline Script

**Implementation with CSP Nonce:**
```html
<script nonce="random-nonce-value">
  window.__INITIAL_DATA__ = {
    user: {id: 123, name: "John Doe"},
    config: {apiUrl: "https://api.example.com"}
  };
</script>
```

**Pros:**
- ✅ Direct JavaScript access
- ✅ Fast for initial render
- ✅ No DOM queries needed
- ✅ Works with all frameworks

**Cons:**
- ❌ Requires CSP nonce for security
- ❌ Global namespace pollution
- ❌ Harder to test in isolation
- ❌ Must manage nonce generation

**Security Considerations:**
- **Always use CSP nonces** for inline scripts
- Generate cryptographically secure nonces per request
- Properly escape data within JavaScript context
- Use `JSON.stringify()` for complex objects

---

### 4. Meta Tags Pattern

**Implementation:**
```html
<meta name="csrf-token" content="abc123">
<meta name="api-base" content="https://api.example.com">
<meta name="user-data" content='{"id":123,"name":"John Doe"}'>
```

```javascript
// Accessing meta tags
const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
const userData = JSON.parse(
  document.querySelector('meta[name="user-data"]').content
);
```

**Pros:**
- ✅ Semantic HTML approach
- ✅ Works with CSP
- ✅ Good for configuration data
- ✅ Standard practice for CSRF tokens

**Cons:**
- ❌ Limited to string values
- ❌ Requires DOM queries
- ❌ Not suitable for large datasets
- ❌ Multiple tags for complex data

---

## Security Best Practices

### 1. Content Security Policy (CSP) Implementation

**Strict CSP with Nonces (Recommended for 2024):**
```http
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  object-src 'none';
  base-uri 'none';
```

**Nonce Generation (Server-side):**
```javascript
// Node.js example
const crypto = require('crypto');

function generateNonce() {
  return crypto.randomBytes(16).toString('base64');
}

// Use nonce in both CSP header and script tags
const nonce = generateNonce();
```

### 2. XSS Prevention Strategies

**JSON Encoding Best Practices:**
```javascript
// Server-side (Node.js)
function safeJsonForHtml(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003C')  // Prevent </script> injection
    .replace(/>/g, '\\u003E')  // Additional safety
    .replace(/&/g, '\\u0026'); // Prevent HTML entity attacks
}

// PHP equivalent
$safeJson = json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT);
```

### 3. Data Sanitization Checklist

- ✅ **Always validate server-side** - Never trust client data
- ✅ **Use proper encoding for context** - HTML, JavaScript, URL, CSS
- ✅ **Implement CSP headers** - Defense in depth
- ✅ **Set security headers**:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 1; mode=block`
- ✅ **Use HTTPS everywhere** - Prevent MITM attacks
- ✅ **Validate JSON schema** - Ensure expected structure

### 4. OWASP Recommendations

Based on OWASP guidelines:
- **Context-aware output encoding** - Match encoding to output context
- **Positive validation** - Allowlist acceptable inputs
- **Principle of least privilege** - Only expose necessary data
- **Defense in depth** - Multiple security layers

---

## Framework-Specific Approaches

### React/Next.js (App Router with RSC)

**React Server Components Pattern:**
```jsx
// app/page.tsx (Server Component)
async function Page() {
  const data = await fetchDataFromDB();

  return <ClientComponent initialData={data} />;
}

// components/ClientComponent.tsx
'use client';

export function ClientComponent({ initialData }) {
  // Data automatically serialized and hydrated
  return <div>{initialData.userName}</div>;
}
```

**Next.js getServerSideProps (Pages Router):**
```javascript
export async function getServerSideProps(context) {
  const data = await fetchData();

  return {
    props: {
      initialData: data, // Automatically serialized
    },
  };
}
```

**Best Practices:**
- Use React Server Components for reduced bundle size
- Leverage streaming for better performance
- Avoid large serialized props (performance impact)
- Use `superjson` for Date/Map/Set serialization

---

### Vue/Nuxt 3

**Nuxt 3 Composables:**
```vue
<script setup>
// Ensures data consistency between server and client
const { data } = await useFetch('/api/user');

// Or for async data with more control
const { data, pending, error } = await useAsyncData(
  'user',
  () => $fetch('/api/user')
);
</script>
```

**State Management for SSR:**
```javascript
// Use useState for SSR-safe state
const user = useState('user', () => null);

// Avoid direct localStorage/sessionStorage
// Use useCookie for SSR-compatible storage
const token = useCookie('auth-token');
```

**Best Practices:**
- Always use `useAsyncData` or `useFetch` for data fetching
- Wrap browser-only APIs in `onMounted()` or `process.client` checks
- Use `useState` for shared server/client state
- Implement lazy hydration for non-critical components

---

### Svelte/SvelteKit

**Load Functions:**
```javascript
// +page.server.js (Server-only)
export async function load({ params }) {
  const data = await db.query(params.id);

  return {
    user: data.user,
    config: data.config
  };
}

// +page.js (Universal - runs on both server and client)
export async function load({ fetch, data }) {
  // Can access server load data
  const response = await fetch('/api/additional');

  return {
    ...data, // Server data
    additional: await response.json()
  };
}
```

**Accessing in Components:**
```svelte
<script>
  export let data; // Automatically receives load function data
</script>

<h1>Welcome {data.user.name}</h1>
```

---

### Rails with Hotwire/Turbo

**Turbo Frames Pattern:**
```erb
<%= turbo_frame_tag "user_data" do %>
  <div data-user="<%= @user.to_json %>">
    <%= render partial: "user_info", locals: { user: @user } %>
  </div>
<% end %>
```

**Stimulus Controller with Data:**
```html
<div data-controller="user"
     data-user-id-value="<%= @user.id %>"
     data-user-name-value="<%= @user.name %>">
</div>
```

```javascript
// user_controller.js
export default class extends Controller {
  static values = { id: Number, name: String }

  connect() {
    console.log(this.idValue, this.nameValue);
  }
}
```

---

### Laravel with Inertia.js

**Server-side:**
```php
return Inertia::render('Users/Show', [
    'user' => [
        'id' => $user->id,
        'name' => $user->name,
        'email' => $user->email,
    ],
]);
```

**Client-side (Vue/React/Svelte):**
```vue
<script setup>
defineProps({
  user: Object,
});
</script>

<template>
  <h1>{{ user.name }}</h1>
</template>
```

---

## Observability and Debugging

### Browser Developer Tools Strategies

**Network Tab Analysis:**
1. **Monitor payload size** - Check Content-Length headers
2. **Verify Content-Type** - Ensure `application/json` for API calls
3. **Inspect request/response** - Use "Preview" and "Response" tabs
4. **Export HAR files** - For detailed analysis and sharing

**Console Debugging Helpers:**
```javascript
// Development-only debug helper
if (process.env.NODE_ENV === 'development') {
  window.__DEBUG__ = {
    initialData: window.__INITIAL_DATA__,
    performance: performance.getEntriesByType('navigation')[0],
    hydrationTime: null,
  };

  console.log('Initial Data:', window.__DEBUG__.initialData);
}
```

### Structured Logging Pattern

```javascript
class DataController {
  constructor() {
    this.logger = new Logger('DataController');
  }

  loadServerData() {
    const startTime = performance.now();

    try {
      const data = this.parseServerData();

      this.logger.info('Data loaded', {
        duration: performance.now() - startTime,
        dataSize: JSON.stringify(data).length,
        keys: Object.keys(data),
      });

      return data;
    } catch (error) {
      this.logger.error('Failed to load data', {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }
}
```

### Observability Best Practices

1. **Use structured logging** - JSON format for easy parsing
2. **Add timing metrics** - Measure parse/load times
3. **Implement error boundaries** - Catch and report failures
4. **Use performance marks** - `performance.mark()` and `performance.measure()`
5. **Add data validation** - Schema validation with detailed errors

---

## Performance Considerations

### Data Size Thresholds

Based on 2024 research and V8 optimization:

| Data Size | Recommended Pattern | Reasoning |
|-----------|-------------------|-----------|
| < 1KB | Inline script with nonce | Minimal overhead, instant access |
| 1-10KB | Data attributes or meta tags | Good balance, CSP-friendly |
| > 10KB | JSON script tag with `JSON.parse()` | 1.7x faster parsing in V8 |
| > 100KB | Separate API call with lazy loading | Avoid blocking initial render |

### Performance Optimization Strategies

**1. Use JSON.parse() for Large Objects:**
```javascript
// Faster for objects > 10KB
<script type="application/json" id="large-data">
  {"large": "data", "here": true}
</script>

// 1.7x faster than object literal
const data = JSON.parse(
  document.getElementById('large-data').textContent
);
```

**2. Lazy Load Non-Critical Data:**
```javascript
// Load critical data inline
window.__CRITICAL__ = { user: {...} };

// Lazy load additional data
if ('requestIdleCallback' in window) {
  requestIdleCallback(() => {
    fetch('/api/additional-data')
      .then(r => r.json())
      .then(data => window.__ADDITIONAL__ = data);
  });
}
```

**3. Stream Large Responses:**
```javascript
// For very large datasets
async function streamData() {
  const response = await fetch('/api/stream');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    processChunk(JSON.parse(chunk));
  }
}
```

---

## Recommendations by Use Case

### Simple Static Sites
**Recommendation:** Data attributes or meta tags
```html
<div id="app" data-config='{"simple":"config"}'>
```
- ✅ No build tools required
- ✅ CSP-friendly
- ✅ Easy to implement

### Single Page Applications (SPAs)
**Recommendation:** JSON script tag with application bootstrap
```html
<script type="application/json" id="initial-state">
  {"user": {...}, "app": {...}}
</script>
<script src="app.bundle.js" defer></script>
```
- ✅ Clean separation
- ✅ Framework agnostic
- ✅ Good performance

### Server-Side Rendered (SSR) Apps
**Recommendation:** Framework-specific patterns
- **Next.js:** React Server Components
- **Nuxt:** `useFetch`/`useAsyncData`
- **SvelteKit:** Load functions
- ✅ Optimized hydration
- ✅ Built-in security
- ✅ Developer experience

### High-Security Applications
**Recommendation:** Strict CSP with nonces + separate API calls
```javascript
// No inline data, fetch everything
async function initApp() {
  const token = document.querySelector('meta[name="csrf"]').content;
  const data = await fetch('/api/initial', {
    headers: { 'X-CSRF-Token': token }
  });
  // Process data
}
```
- ✅ Maximum security
- ✅ No data in HTML
- ✅ Full audit trail

### Performance-Critical Applications
**Recommendation:** Inline critical data, lazy load rest
```html
<!-- Critical data inline -->
<script nonce="xyz">
  window.__CRITICAL__ = {"user": {...}};
</script>

<!-- Non-critical data lazy loaded -->
<script src="lazy-loader.js" defer></script>
```
- ✅ Fast initial render
- ✅ Progressive enhancement
- ✅ Optimal user experience

---

## Implementation Checklist

### Security Checklist
- [ ] Implement Content Security Policy with nonces
- [ ] Enable security headers (HSTS, X-Frame-Options, etc.)
- [ ] Use HTTPS everywhere
- [ ] Sanitize all user inputs server-side
- [ ] Encode data properly for context (HTML, JS, URL)
- [ ] Validate JSON schema after parsing
- [ ] Use `JSON_HEX_TAG` or equivalent encoding
- [ ] Set `Content-Type: application/json` for API responses

### Observability Checklist
- [ ] Add structured logging for data operations
- [ ] Implement performance timing
- [ ] Use browser dev tools effectively
- [ ] Add error boundaries and reporting
- [ ] Create debug mode for development
- [ ] Export HAR files for debugging
- [ ] Monitor bundle sizes and load times

### Maintainability Checklist
- [ ] Document data flow clearly
- [ ] Use TypeScript/JSDoc for type safety
- [ ] Implement data validation
- [ ] Create reusable data loading utilities
- [ ] Follow framework conventions
- [ ] Add comprehensive error handling
- [ ] Write tests for data loading logic

---

## Authoritative Sources and References

### Security Resources
- [OWASP Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP Content Security Policy Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [MDN Content Security Policy Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [Google's Strict CSP Guide](https://csp.withgoogle.com/docs/strict-csp.html)

### Framework Documentation
- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Nuxt 3 Data Fetching](https://nuxt.com/docs/getting-started/data-fetching)
- [SvelteKit Loading Data](https://kit.svelte.dev/docs/load)
- [Hotwire Turbo Handbook](https://turbo.hotwired.dev/handbook/introduction)
- [Inertia.js Documentation](https://inertiajs.com/)

### Performance Resources
- [V8 Blog - Cost of JavaScript](https://v8.dev/blog/cost-of-javascript-2019)
- [web.dev - Strict CSP](https://web.dev/articles/strict-csp)
- [Chrome DevTools Network Guide](https://developer.chrome.com/docs/devtools/network)

### Standards and Specifications
- [HTML5 Data Attributes](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/data-*)
- [JSON Specification](https://www.json.org/)
- [CSP Level 3 Specification](https://www.w3.org/TR/CSP3/)

---

## Conclusion

The landscape of server-to-client data passing in 2024 emphasizes:

1. **Security First:** Strict CSP with nonces is becoming the standard
2. **Framework Integration:** Modern frameworks handle complexity transparently
3. **Performance Awareness:** JSON.parse() for large objects, lazy loading for non-critical data
4. **Developer Experience:** Better tooling and debugging capabilities
5. **Standards Compliance:** Following OWASP and MDN best practices

The choice of pattern depends on your specific requirements:
- **Security requirements** (banking vs blog)
- **Performance needs** (initial load vs ongoing updates)
- **Framework constraints** (vanilla JS vs React/Vue/Svelte)
- **Team expertise** (simple patterns vs advanced techniques)
- **Maintenance considerations** (long-term support vs quick prototype)

By following the patterns and practices outlined in this report, developers can create secure, performant, and maintainable cross-controller implementations that effectively pass data from server to client while preventing XSS attacks and providing excellent observability.