/**
 * Code Generators for XControllers Patterns
 */

export interface GenerateCodeOptions {
  pattern: string;
  framework?: string;
  dataExample?: any;
  includeTests?: boolean;
  includeCsp?: boolean;
}

export function generateSecureCode(options: GenerateCodeOptions): {
  server: string;
  client: string;
  csp?: string;
  tests?: string;
} {
  const { pattern, framework = 'express', includeTests = true, includeCsp = true } = options;

  switch (pattern) {
    case 'jsonScriptTag':
      return generateJsonScriptPattern(framework, includeTests, includeCsp);
    case 'dataAttributes':
      return generateDataAttributesPattern(framework, includeTests, includeCsp);
    case 'windowGlobal':
      return generateWindowGlobalPattern(framework, includeTests, includeCsp);
    default:
      throw new Error(`Unknown pattern: ${pattern}`);
  }
}

function generateJsonScriptPattern(framework: string, includeTests: boolean, includeCsp: boolean) {
  const server = `// Server-side code (${framework})
import crypto from 'crypto';

// Generate cryptographically secure nonce
function generateNonce(): string {
  return crypto.randomBytes(16).toString('base64');
}

// Encode JSON safely for embedding in HTML
function encodeJsonForHtml(data: any): string {
  return JSON.stringify(data)
    .replace(/</g, '\\\\u003C')
    .replace(/>/g, '\\\\u003E')
    .replace(/&/g, '\\\\u0026')
    .replace(/\\u2028/g, '\\\\u2028')  // Line separator
    .replace(/\\u2029/g, '\\\\u2029'); // Paragraph separator
}

// Middleware to add nonce to response locals
export function nonceMiddleware(req: any, res: any, next: any) {
  res.locals.nonce = generateNonce();
  next();
}

// In your route handler
app.get('/', nonceMiddleware, (req, res) => {
  const initialData = {
    user: { id: 123, name: 'John' },
    config: { theme: 'dark' }
  };

  const encodedData = encodeJsonForHtml(initialData);

  res.send(\`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Secure App</title>
      </head>
      <body>
        <div id="root"></div>

        <!-- Secure data embedding -->
        <script type="application/json" id="initial-data" nonce="\${res.locals.nonce}">
          \${encodedData}
        </script>

        <script src="/app.js" nonce="\${res.locals.nonce}"></script>
      </body>
    </html>
  \`);
});`;

  const client = `// Client-side code
class DataController {
  private cache: Map<string, any> = new Map();

  loadData<T>(scriptId: string): T | null {
    // Check cache first
    if (this.cache.has(scriptId)) {
      return this.cache.get(scriptId);
    }

    const scriptTag = document.getElementById(scriptId);
    if (!scriptTag || scriptTag.type !== 'application/json') {
      console.error(\`Script tag with id "\${scriptId}" not found or wrong type\`);
      return null;
    }

    try {
      const data = JSON.parse(scriptTag.textContent || '');

      // Validate data (optional - add your schema validation)
      if (!this.validateData(data)) {
        console.error('Data validation failed');
        return null;
      }

      // Cache the parsed data
      this.cache.set(scriptId, data);

      return data;
    } catch (error) {
      console.error(\`Failed to parse data from \${scriptId}:\`, error);
      return null;
    }
  }

  private validateData(data: any): boolean {
    // Add your validation logic here
    // Example: check required fields, types, etc.
    return data !== null && typeof data === 'object';
  }
}

// Usage
const dataController = new DataController();
const initialData = dataController.loadData<{
  user: { id: number; name: string };
  config: { theme: string };
}>('initial-data');

if (initialData) {
  console.log('User:', initialData.user);
  console.log('Config:', initialData.config);
  // Initialize your app with the data
}`;

  const csp = includeCsp ? `// CSP Configuration
app.use((req, res, next) => {
  const nonce = res.locals.nonce;

  res.setHeader(
    'Content-Security-Policy',
    \`default-src 'self'; ` +
    `script-src 'self' 'nonce-\${nonce}'; ` +
    `style-src 'self' 'nonce-\${nonce}'; ` +
    `img-src 'self' data: https:; ` +
    `font-src 'self' data:; ` +
    `connect-src 'self'; ` +
    `frame-ancestors 'none'; ` +
    `base-uri 'self'; ` +
    `form-action 'self';\`
  );

  // Additional security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // HSTS (only in production with HTTPS)
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
});` : '';

  const tests = includeTests ? `// Test Suite
import { describe, test, expect } from '@jest/globals';

describe('XControllers Security Tests', () => {
  test('should encode dangerous characters', () => {
    const data = { html: '<script>alert("xss")</script>' };
    const encoded = encodeJsonForHtml(data);

    expect(encoded).not.toContain('<script>');
    expect(encoded).toContain('\\\\u003Cscript\\\\u003E');
  });

  test('should not execute embedded scripts', () => {
    const malicious = {
      payload: '</script><script>alert("xss")</script>'
    };
    const encoded = encodeJsonForHtml(malicious);

    expect(encoded).not.toContain('</script>');
  });

  test('should parse valid data correctly', () => {
    const dataController = new DataController();

    // Create a mock script element
    const script = document.createElement('script');
    script.type = 'application/json';
    script.id = 'test-data';
    script.textContent = JSON.stringify({ test: 'value' });
    document.body.appendChild(script);

    const data = dataController.loadData('test-data');
    expect(data).toEqual({ test: 'value' });

    // Cleanup
    document.body.removeChild(script);
  });

  test('should generate cryptographically secure nonces', () => {
    const nonce1 = generateNonce();
    const nonce2 = generateNonce();

    expect(nonce1).not.toBe(nonce2);
    expect(nonce1.length).toBeGreaterThan(16);
  });
});` : '';

  return { server, client, csp, tests };
}

function generateDataAttributesPattern(framework: string, includeTests: boolean, includeCsp: boolean) {
  const server = `// Server-side code (${framework})
import crypto from 'crypto';

function encodeForDataAttribute(data: any): string {
  return JSON.stringify(data)
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/&/g, '&amp;');
}

app.get('/', (req, res) => {
  const config = {
    apiUrl: '/api',
    features: ['search', 'analytics']
  };

  res.send(\`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>App</title>
      </head>
      <body>
        <div id="app"
             data-config="\${encodeForDataAttribute(config)}"
             data-user-id="123">
          Loading...
        </div>
        <script src="/app.js"></script>
      </body>
    </html>
  \`);
});`;

  const client = `// Client-side code
class DataAttributeController {
  loadDataFromElement<T>(element: HTMLElement, attributeName: string): T | null {
    const encoded = element.getAttribute(attributeName);
    if (!encoded) {
      console.error(\`Attribute "\${attributeName}" not found\`);
      return null;
    }

    try {
      return JSON.parse(encoded) as T;
    } catch (error) {
      console.error(\`Failed to parse data from \${attributeName}:\`, error);
      return null;
    }
  }
}

// Usage
const controller = new DataAttributeController();
const appElement = document.getElementById('app');

if (appElement) {
  const config = controller.loadDataFromElement<{
    apiUrl: string;
    features: string[];
  }>(appElement, 'data-config');

  console.log('Config:', config);
}`;

  const csp = includeCsp ? `// No inline scripts needed - data attributes are CSP-friendly!
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self';"
  );
  next();
});` : '';

  const tests = includeTests ? `// Test Suite
describe('Data Attributes Pattern Tests', () => {
  test('should encode HTML entities', () => {
    const data = { html: '<div>test</div>' };
    const encoded = encodeForDataAttribute(data);

    expect(encoded).toContain('&lt;');
    expect(encoded).toContain('&gt;');
  });
});` : '';

  return { server, client, csp, tests };
}

function generateWindowGlobalPattern(framework: string, includeTests: boolean, includeCsp: boolean) {
  const server = `// Server-side code (${framework})
import crypto from 'crypto';

function generateNonce(): string {
  return crypto.randomBytes(16).toString('base64');
}

function encodeJsonForHtml(data: any): string {
  return JSON.stringify(data)
    .replace(/</g, '\\\\u003C')
    .replace(/>/g, '\\\\u003E')
    .replace(/&/g, '\\\\u0026');
}

export function nonceMiddleware(req: any, res: any, next: any) {
  res.locals.nonce = generateNonce();
  next();
}

app.get('/', nonceMiddleware, (req, res) => {
  const config = { apiUrl: '/api', theme: 'dark' };

  res.send(\`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>App</title>
      </head>
      <body>
        <div id="root"></div>

        <script nonce="\${res.locals.nonce}">
          window.__CONFIG__ = \${encodeJsonForHtml(config)};
        </script>

        <script src="/app.js" nonce="\${res.locals.nonce}"></script>
      </body>
    </html>
  \`);
});`;

  const client = `// Client-side code
interface AppConfig {
  apiUrl: string;
  theme: string;
}

// Access the global configuration
const config: AppConfig = (window as any).__CONFIG__;

if (!config) {
  console.error('Configuration not loaded');
} else {
  console.log('Config loaded:', config);
  // Initialize your app
}`;

  const csp = includeCsp ? `// CSP with nonces
app.use((req, res, next) => {
  const nonce = res.locals.nonce;
  res.setHeader(
    'Content-Security-Policy',
    \`default-src 'self'; script-src 'self' 'nonce-\${nonce}';\`
  );
  next();
});` : '';

  const tests = includeTests ? `// Test Suite
describe('Window Global Pattern Tests', () => {
  test('should set window global', () => {
    (window as any).__CONFIG__ = { test: true };
    expect((window as any).__CONFIG__.test).toBe(true);
  });
});` : '';

  return { server, client, csp, tests };
}

export function generateCspConfig(options: {
  nonces: boolean;
  strictDynamic?: boolean;
  reportUri?: string;
}): string {
  const { nonces, strictDynamic = false, reportUri } = options;

  let cspDirectives = [
    "default-src 'self'",
  ];

  if (nonces) {
    cspDirectives.push("script-src 'self' 'nonce-{NONCE}'");
    cspDirectives.push("style-src 'self' 'nonce-{NONCE}'");
  } else {
    cspDirectives.push("script-src 'self'");
    cspDirectives.push("style-src 'self'");
  }

  if (strictDynamic) {
    cspDirectives = cspDirectives.map(d =>
      d.includes('script-src') ? d + " 'strict-dynamic'" : d
    );
  }

  cspDirectives.push(
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  );

  if (reportUri) {
    cspDirectives.push(`report-uri ${reportUri}`);
  }

  return cspDirectives.join('; ') + ';';
}
