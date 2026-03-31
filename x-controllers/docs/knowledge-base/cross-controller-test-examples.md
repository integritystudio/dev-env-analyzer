# Cross-Controller Agent Test Examples

This document provides real-world test cases to verify the cross-controller-refactor agent is working correctly.

## Test Case 1: Legacy PHP Refactoring

### Input Code (Vulnerable)
```php
<?php
// legacy.php - DANGEROUS CODE
$user_data = [
    'name' => $_GET['name'],
    'role' => 'admin',
    'apiKey' => 'secret123'
];
?>
<!DOCTYPE html>
<html>
<head>
    <title>Dashboard</title>
</head>
<body>
    <script>
        var userData = <?php echo json_encode($user_data); ?>;
        console.log(userData);
    </script>
</body>
</html>
```

### Test Command
```bash
/refactor-cross-controller
```

### Expected Agent Response

The agent should:
1. ✅ Identify the XSS vulnerability (unescaped user input)
2. ✅ Flag the CSP violation (inline script without nonce)
3. ✅ Recommend JSON script tag pattern
4. ✅ Generate secure refactored code
5. ✅ Provide CSP header configuration
6. ✅ Include integrity checking
7. ✅ Add security tests

### Expected Output Structure

**Server-side (Refactored):**
```php
<?php
// Secure implementation with nonce and proper encoding
require_once 'vendor/autoload.php';

function generateNonce() {
    return base64_encode(random_bytes(16));
}

function renderSecureData($data, $nonce) {
    $json = json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP);
    return "<script type=\"application/json\" id=\"user-data\" nonce=\"{$nonce}\">{$json}</script>";
}

session_start();
$nonce = generateNonce();

// Sanitize input
$user_data = [
    'name' => htmlspecialchars($_GET['name'] ?? 'Guest', ENT_QUOTES, 'UTF-8'),
    'role' => 'admin',
    // Never expose API keys to client!
    // 'apiKey' => 'secret123' // REMOVED
];

// Set CSP headers
header("Content-Security-Policy: script-src 'nonce-{$nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none';");
header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: DENY");
?>
<!DOCTYPE html>
<html>
<head>
    <title>Dashboard</title>
</head>
<body>
    <?php echo renderSecureData($user_data, $nonce); ?>
    <script nonce="<?php echo $nonce; ?>">
        const script = document.getElementById('user-data');
        const userData = JSON.parse(script.textContent);
        console.log(userData);
    </script>
</body>
</html>
```

## Test Case 2: React/Next.js App

### Input Code (Suboptimal)
```jsx
// pages/dashboard.js
export async function getServerSideProps(context) {
  const data = await fetchDashboardData();
  return {
    props: {
      initialHTML: renderToString(<Dashboard data={data} />) // ❌ Wrong approach
    }
  };
}

export default function DashboardPage({ initialHTML }) {
  return <div dangerouslySetInnerHTML={{ __html: initialHTML }} />; // ❌ Dangerous
}
```

### Test Command
```bash
Use cross-controller-refactor to modernize this Next.js component
```

### Expected Agent Response

Should recommend:
1. ✅ Use proper Next.js patterns (Server Components or serialization)
2. ✅ Remove `dangerouslySetInnerHTML`
3. ✅ Use automatic serialization
4. ✅ Add TypeScript types

### Expected Output
```typescript
// pages/dashboard.tsx
import { GetServerSideProps } from 'next';

interface DashboardData {
  metrics: MetricData[];
  user: UserData;
}

export const getServerSideProps: GetServerSideProps<{
  data: DashboardData;
}> = async (context) => {
  const data = await fetchDashboardData();

  // Next.js automatically serializes props safely
  return {
    props: {
      data
    }
  };
};

export default function DashboardPage({ data }: { data: DashboardData }) {
  return <Dashboard data={data} />;
}
```

## Test Case 3: Vue/Nuxt Application

### Input Code (Problematic)
```vue
<!-- pages/profile.vue -->
<template>
  <div v-html="userProfileHTML"></div> <!-- ❌ XSS risk -->
</template>

<script>
export default {
  async asyncData({ params }) {
    const response = await fetch(`/api/user/${params.id}`);
    const html = await response.text();
    return { userProfileHTML: html }; // ❌ Unsafe
  }
}
</script>
```

### Test Command
```bash
/refactor-cross-controller for this Vue component
```

### Expected Output
```vue
<!-- pages/profile.vue -->
<template>
  <div>
    <UserProfile :user="userData" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const route = useRoute();
const userId = route.params.id;

// Safe data fetching with Nuxt 3
const { data: userData, error } = await useFetch(`/api/user/${userId}`, {
  // Type-safe response
  transform: (data): UserProfile => ({
    id: data.id,
    name: sanitizeString(data.name),
    email: sanitizeString(data.email),
    // ... other fields
  })
});

if (error.value) {
  throw createError({
    statusCode: 404,
    message: 'User not found'
  });
}
</script>
```

## Test Case 4: Rails with Hotwire

### Input Code (Insecure)
```erb
<!-- app/views/dashboard/index.html.erb -->
<script>
  window.dashboardData = <%= raw @dashboard_data.to_json %>;
</script>

<div id="dashboard"></div>

<script>
  // Initialize with window.dashboardData
  initDashboard(window.dashboardData);
</script>
```

### Test Command
```bash
Refactor this Rails view to use Hotwire best practices
```

### Expected Output
```erb
<!-- app/views/dashboard/index.html.erb -->
<div data-controller="dashboard"
     data-dashboard-config-value="<%= @dashboard_data.to_json.gsub('<', '\u003C').gsub('>', '\u003E') %>"
     data-dashboard-nonce-value="<%= content_security_policy_nonce %>">
  <!-- Dashboard content managed by Stimulus -->
</div>

<%# app/javascript/controllers/dashboard_controller.js %>
<script nonce="<%= content_security_policy_nonce %>">
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static values = { config: Object, nonce: String }

  connect() {
    this.initializeDashboard(this.configValue);
  }

  initializeDashboard(config) {
    console.log('Dashboard initialized with:', config);
    // Safe to use config here
  }
}
</script>
```

## Test Case 5: Large Data (> 100KB)

### Input Code (Inefficient)
```javascript
// Server
app.get('/products', (req, res) => {
  const products = getAllProducts(); // 500KB of data
  res.send(`
    <script>
      window.products = ${JSON.stringify(products)}; // ❌ Slow initial load
    </script>
  `);
});
```

### Test Command
```bash
Optimize large data passing for this endpoint
```

### Expected Output
```javascript
// Server - Lazy loading approach
app.get('/products', (req, res) => {
  // Send minimal initial data
  const initialProducts = getInitialProducts(20); // First 20 products
  const totalCount = getProductCount();

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="products-total" content="${totalCount}">
      </head>
      <body>
        <script type="application/json" id="initial-products" nonce="${res.locals.nonce}">
          ${JSON.stringify(initialProducts).replace(/</g, '\\u003C')}
        </script>
        <div id="products-list"></div>
        <script src="/products-loader.js" nonce="${res.locals.nonce}"></script>
      </body>
    </html>
  `);
});

// Pagination endpoint
app.get('/api/products', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const products = getProducts(page, 20);
  res.json(products);
});
```

```javascript
// Client - products-loader.js
class ProductsLoader {
  constructor() {
    this.loadInitialProducts();
  }

  loadInitialProducts() {
    const script = document.getElementById('initial-products');
    this.products = JSON.parse(script.textContent);
    this.renderProducts(this.products);

    // Lazy load remaining products
    this.loadRemainingProducts();
  }

  async loadRemainingProducts() {
    const total = parseInt(document.querySelector('meta[name="products-total"]').content);
    const loaded = this.products.length;
    const remaining = total - loaded;

    if (remaining > 0) {
      const pages = Math.ceil(remaining / 20);
      for (let i = 2; i <= pages + 1; i++) {
        await this.loadPage(i);
      }
    }
  }

  async loadPage(page) {
    const response = await fetch(`/api/products?page=${page}`);
    const products = await response.json();
    this.products.push(...products);
    this.renderProducts(products);
  }

  renderProducts(products) {
    // Render logic
  }
}

new ProductsLoader();
```

## Test Case 6: Django Template

### Input Code (Unsafe)
```django
<!-- templates/profile.html -->
<script>
  var userProfile = {{ user_profile|safe }};  {# ❌ DANGEROUS #}
</script>
```

### Test Command
```bash
Make this Django template secure
```

### Expected Output
```django
<!-- templates/profile.html -->
{{ user_profile|json_script:"user-profile-data" }}

<script nonce="{{ request.csp_nonce }}">
  const dataElement = document.getElementById('user-profile-data');
  const userProfile = JSON.parse(dataElement.textContent);

  // Validate data
  if (!userProfile.id || !userProfile.username) {
    console.error('Invalid user profile data');
    throw new Error('Data validation failed');
  }

  // Safe to use
  initializeProfile(userProfile);
</script>
```

## Automated Testing Suite

### Security Test Template
```typescript
import { describe, it, expect } from '@jest/globals';

describe('Cross-Controller Security', () => {
  it('should prevent XSS in JSON encoding', () => {
    const malicious = {
      script: '</script><script>alert("XSS")</script>',
      html: '<img src=x onerror=alert(1)>'
    };

    const encoded = JSON.stringify(malicious)
      .replace(/</g, '\\u003C')
      .replace(/>/g, '\\u003E');

    expect(encoded).not.toContain('</script>');
    expect(encoded).not.toContain('<img');
    expect(encoded).toContain('\\u003C');
    expect(encoded).toContain('\\u003E');
  });

  it('should verify data integrity', async () => {
    const data = { test: 'value' };
    const json = JSON.stringify(data);
    const hash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(json)
    );
    const hashBase64 = btoa(String.fromCharCode(...new Uint8Array(hash)));

    // Tamper with data
    const tamperedData = { test: 'changed' };
    const tamperedJson = JSON.stringify(tamperedData);

    const isValid = await verifyIntegrity(tamperedJson, hashBase64);
    expect(isValid).toBe(false);
  });

  it('should escape Unicode line separators', () => {
    const data = {
      text: 'Line\u2028Separator\u2029Paragraph'
    };

    const encoded = JSON.stringify(data)
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');

    expect(encoded).toContain('\\u2028');
    expect(encoded).toContain('\\u2029');
  });
});
```

### Performance Test Template
```typescript
describe('Cross-Controller Performance', () => {
  it('should parse 10KB data in < 10ms', () => {
    const largeData = generateTestData(10 * 1024); // 10KB
    const json = JSON.stringify(largeData);

    const start = performance.now();
    JSON.parse(json);
    const duration = performance.now() - start;

    expect(duration).toBeLessThan(10);
  });

  it('should prefer JSON.parse over eval', () => {
    const data = generateTestData(5 * 1024);
    const json = JSON.stringify(data);

    // Measure JSON.parse
    const parseStart = performance.now();
    JSON.parse(json);
    const parseDuration = performance.now() - parseStart;

    // Measure eval (unsafe, for comparison only)
    const evalStart = performance.now();
    eval(`(${json})`);
    const evalDuration = performance.now() - evalStart;

    // JSON.parse should be faster
    expect(parseDuration).toBeLessThan(evalDuration);
  });
});
```

## Agent Self-Test Checklist

When testing the agent, verify it:

- [ ] Identifies all security vulnerabilities
- [ ] Recommends appropriate patterns based on data size
- [ ] Generates CSP-compliant code
- [ ] Includes proper JSON encoding (`\u003C` for `<`)
- [ ] Adds integrity checking
- [ ] Provides TypeScript types when applicable
- [ ] Includes comprehensive tests
- [ ] Adds observability/logging
- [ ] Generates framework-specific solutions
- [ ] Provides migration documentation
- [ ] Includes rollback procedures
- [ ] Adds performance optimizations
- [ ] Implements error handling
- [ ] Creates debug modes

## Quick Validation Commands

### Check agent exists
```bash
ls -lah ~/.config/claude-code/agents/cross-controller-refactor.md
```

### Check slash command exists
```bash
ls -lah ~/.config/claude-code/commands/refactor-cross-controller.md
```

### Read quick reference
```bash
cat ~/.config/claude-code/agents/cross-controller-quick-reference.md
```

### View research report
```bash
cat ~/cross-controller-research-report.md | head -100
```

## Success Criteria

A successful refactoring should:

1. ✅ Remove all XSS vulnerabilities
2. ✅ Achieve CSP compliance
3. ✅ Improve parse performance
4. ✅ Add integrity verification
5. ✅ Include comprehensive tests
6. ✅ Provide clear migration path
7. ✅ Add observability features
8. ✅ Document security improvements

## Common Errors to Test For

### Error 1: Missing Nonce
```javascript
// ❌ Missing nonce
<script>const data = ...;</script>

// ✅ With nonce
<script nonce="${nonce}">const data = ...;</script>
```

### Error 2: Unescaped JSON
```javascript
// ❌ XSS vulnerability
JSON.stringify(data)

// ✅ Safe encoding
JSON.stringify(data).replace(/</g, '\\u003C')
```

### Error 3: Wrong Script Type
```html
<!-- ❌ Executable script -->
<script>{"data": "value"}</script>

<!-- ✅ Non-executable JSON -->
<script type="application/json">{"data": "value"}</script>
```

### Error 4: Missing CSP Headers
```javascript
// ❌ No CSP
res.send(html);

// ✅ With CSP
res.setHeader('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic';`);
res.send(html);
```

## Agent Performance Benchmarks

Expected agent response times:

| Task | Expected Time | Complexity |
|------|---------------|------------|
| Analyze small file (<100 lines) | 5-10s | Low |
| Refactor simple pattern | 10-20s | Low |
| Refactor complex app | 30-60s | Medium |
| Generate full test suite | 15-30s | Medium |
| Framework migration | 45-90s | High |

## Conclusion

These test cases validate that the cross-controller-refactor agent:
- Correctly identifies security vulnerabilities
- Recommends appropriate patterns
- Generates production-ready code
- Includes comprehensive security measures
- Provides complete documentation
- Supports multiple frameworks

Use these test cases to verify the agent is working as expected!
