# Cross-Controller Code Examples
## Production-Ready Implementations

This document provides complete, production-ready code examples for implementing cross-controller patterns with proper security, observability, and error handling.

---

## Table of Contents
1. [Secure Data Attribute Implementation](#secure-data-attribute-implementation)
2. [CSP-Compliant JSON Script Pattern](#csp-compliant-json-script-pattern)
3. [Window Global with Nonce Pattern](#window-global-with-nonce-pattern)
4. [Framework Implementations](#framework-implementations)
5. [Utility Libraries](#utility-libraries)

---

## Secure Data Attribute Implementation

### Server-Side (Node.js/Express)

```javascript
// server/utils/data-encoder.js
const crypto = require('crypto');

class SecureDataEncoder {
  constructor(options = {}) {
    this.maxAttributeSize = options.maxAttributeSize || 65536; // 64KB limit
    this.enableCompression = options.enableCompression || false;
  }

  /**
   * Safely encode data for HTML attributes
   * @param {any} data - Data to encode
   * @returns {string} - HTML-safe encoded string
   */
  encodeForAttribute(data) {
    const json = JSON.stringify(data);

    if (json.length > this.maxAttributeSize) {
      throw new Error(`Data exceeds maximum attribute size: ${json.length} bytes`);
    }

    // HTML entity encoding for attribute context
    return json
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\//g, '&#x2F;');
  }

  /**
   * Generate integrity hash for data validation
   * @param {string} data - Encoded data
   * @returns {string} - SHA256 hash
   */
  generateIntegrity(data) {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('base64');
  }
}

// server/routes/page.js
const express = require('express');
const router = express.Router();
const encoder = new SecureDataEncoder();

router.get('/dashboard', async (req, res) => {
  const userData = {
    id: req.user.id,
    name: req.user.name,
    permissions: req.user.permissions
  };

  const configData = {
    apiUrl: process.env.API_URL,
    features: {
      darkMode: true,
      notifications: true
    }
  };

  const encodedUser = encoder.encodeForAttribute(userData);
  const encodedConfig = encoder.encodeForAttribute(configData);

  res.render('dashboard', {
    userDataAttr: encodedUser,
    userIntegrity: encoder.generateIntegrity(encodedUser),
    configDataAttr: encodedConfig,
    configIntegrity: encoder.generateIntegrity(encodedConfig),
  });
});

module.exports = router;
```

### HTML Template

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard</title>
  <meta name="csp-nonce" content="<%= nonce %>">
</head>
<body>
  <div id="app"
       data-user='<%= userDataAttr %>'
       data-user-integrity="<%= userIntegrity %>"
       data-config='<%= configDataAttr %>'
       data-config-integrity="<%= configIntegrity %>">
    <!-- Application content -->
  </div>

  <script src="/js/data-controller.js" defer></script>
</body>
</html>
```

### Client-Side JavaScript

```javascript
// public/js/data-controller.js
class DataController {
  constructor(elementId) {
    this.element = document.getElementById(elementId);
    this.data = {};
    this.logger = new Logger('DataController');
  }

  /**
   * Verify data integrity using SHA256 hash
   */
  async verifyIntegrity(data, expectedHash) {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashBase64 = btoa(String.fromCharCode(...hashArray));

    return hashBase64 === expectedHash;
  }

  /**
   * Safely parse and validate JSON data
   */
  async parseSecureData(attributeName) {
    const startTime = performance.now();

    try {
      const rawData = this.element.dataset[attributeName];
      const integrityHash = this.element.dataset[`${attributeName}Integrity`];

      if (!rawData) {
        throw new Error(`No data found for attribute: ${attributeName}`);
      }

      // Verify integrity if hash is provided
      if (integrityHash && !(await this.verifyIntegrity(rawData, integrityHash))) {
        throw new Error(`Integrity check failed for: ${attributeName}`);
      }

      const parsedData = JSON.parse(rawData);

      this.logger.info(`Data parsed successfully`, {
        attribute: attributeName,
        parseTime: performance.now() - startTime,
        dataSize: rawData.length
      });

      return parsedData;

    } catch (error) {
      this.logger.error(`Failed to parse data`, {
        attribute: attributeName,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Initialize and load all data
   */
  async initialize() {
    try {
      this.data.user = await this.parseSecureData('user');
      this.data.config = await this.parseSecureData('config');

      this.logger.info('DataController initialized', {
        hasUser: !!this.data.user,
        hasConfig: !!this.data.config
      });

      // Dispatch custom event for other components
      window.dispatchEvent(new CustomEvent('dataControllerReady', {
        detail: this.data
      }));

      return this.data;

    } catch (error) {
      this.logger.error('Failed to initialize DataController', error);
      // Fallback to API fetch if needed
      return this.fetchFromAPI();
    }
  }

  /**
   * Fallback: Fetch data from API
   */
  async fetchFromAPI() {
    const response = await fetch('/api/initial-data', {
      credentials: 'same-origin',
      headers: {
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`API fetch failed: ${response.status}`);
    }

    return response.json();
  }
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
  const controller = new DataController('app');
  const data = await controller.initialize();

  // Make data available globally if needed
  window.__APP_DATA__ = data;
});
```

---

## CSP-Compliant JSON Script Pattern

### Server-Side Implementation

```javascript
// server/utils/json-script-encoder.js
class JSONScriptEncoder {
  /**
   * Encode JSON for safe embedding in script tags
   * Prevents XSS via </script> injection
   */
  static encode(data) {
    return JSON.stringify(data)
      .replace(/</g, '\\u003C')
      .replace(/>/g, '\\u003E')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028') // Line separator
      .replace(/\u2029/g, '\\u2029'); // Paragraph separator
  }

  /**
   * Generate unique ID for script tag
   */
  static generateId(prefix = 'data') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create complete script tag with data
   */
  static createScriptTag(data, id = null) {
    const scriptId = id || this.generateId();
    const encodedData = this.encode(data);

    return {
      id: scriptId,
      tag: `<script type="application/json" id="${scriptId}">${encodedData}</script>`
    };
  }
}

// server/middleware/render-data.js
function renderWithData(req, res, next) {
  res.renderWithData = function(view, viewData = {}, scriptData = {}) {
    const scripts = [];

    // Process each data section
    Object.entries(scriptData).forEach(([key, value]) => {
      const script = JSONScriptEncoder.createScriptTag(value, `server-data-${key}`);
      scripts.push(script);
    });

    // Add scripts to view data
    viewData.dataScripts = scripts.map(s => s.tag).join('\n');
    viewData.dataScriptIds = scripts.map(s => s.id);

    return res.render(view, viewData);
  };

  next();
}

module.exports = { JSONScriptEncoder, renderWithData };
```

### HTML Template with Multiple Data Scripts

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Application</title>
  <meta http-equiv="Content-Security-Policy"
        content="default-src 'self';
                 script-src 'self' 'nonce-<%= nonce %>';
                 style-src 'self' 'unsafe-inline';">
</head>
<body>
  <!-- Data scripts (non-executable) -->
  <%- dataScripts %>

  <!-- Application root -->
  <div id="app">Loading...</div>

  <!-- Application JavaScript -->
  <script nonce="<%= nonce %>">
    // Safe data loader
    class DataLoader {
      constructor() {
        this.data = {};
        this.loaded = false;
      }

      loadFromScript(scriptId) {
        const element = document.getElementById(scriptId);
        if (!element) {
          console.warn(`Script element not found: ${scriptId}`);
          return null;
        }

        try {
          return JSON.parse(element.textContent);
        } catch (error) {
          console.error(`Failed to parse script ${scriptId}:`, error);
          return null;
        }
      }

      loadAll(scriptIds) {
        scriptIds.forEach(id => {
          const key = id.replace('server-data-', '');
          this.data[key] = this.loadFromScript(id);
        });

        this.loaded = true;
        return this.data;
      }
    }

    // Initialize data loader
    const dataLoader = new DataLoader();
    const scriptIds = <%- JSON.stringify(dataScriptIds) %>;
    const serverData = dataLoader.loadAll(scriptIds);

    // Make available to application
    window.__SERVER_DATA__ = serverData;
  </script>

  <script src="/js/app.bundle.js" nonce="<%= nonce %>" defer></script>
</body>
</html>
```

---

## Window Global with Nonce Pattern

### Server-Side Nonce Generation

```javascript
// server/middleware/csp-nonce.js
const crypto = require('crypto');

class CSPNonceMiddleware {
  constructor(options = {}) {
    this.headerName = options.headerName || 'Content-Security-Policy';
    this.reportUri = options.reportUri || '/csp-report';
  }

  generateNonce() {
    return crypto.randomBytes(16).toString('base64');
  }

  buildCSPHeader(nonce) {
    return [
      `default-src 'self'`,
      `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
      `style-src 'self' 'unsafe-inline'`,
      `img-src 'self' data: https:`,
      `font-src 'self'`,
      `connect-src 'self'`,
      `frame-ancestors 'none'`,
      `base-uri 'self'`,
      `form-action 'self'`,
      `report-uri ${this.reportUri}`
    ].join('; ');
  }

  middleware() {
    return (req, res, next) => {
      // Generate unique nonce for this request
      const nonce = this.generateNonce();

      // Store nonce for use in templates
      res.locals.nonce = nonce;

      // Set CSP header
      res.setHeader(this.headerName, this.buildCSPHeader(nonce));

      // Also set other security headers
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

      next();
    };
  }
}

module.exports = CSPNonceMiddleware;
```

### Template with Nonce Usage

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Secure Application</title>
</head>
<body>
  <div id="app"></div>

  <!-- Initial data with nonce -->
  <script nonce="<%= nonce %>">
    (function() {
      'use strict';

      // Create namespaced global
      window.__APP__ = window.__APP__ || {};

      // Safely assign server data
      window.__APP__.initialData = <%= JSON.stringify(serverData)
        .replace(/</g, '\\u003C')
        .replace(/>/g, '\\u003E')
        .replace(/&/g, '\\u0026') %>;

      // Add metadata
      window.__APP__.metadata = {
        version: '<%= version %>',
        environment: '<%= environment %>',
        timestamp: new Date().toISOString(),
        nonce: '<%= nonce %>'
      };

      // Freeze to prevent modification
      Object.freeze(window.__APP__.initialData);
      Object.freeze(window.__APP__.metadata);

      // Debug mode for development
      <% if (environment === 'development') { %>
      window.__APP__.debug = {
        logLevel: 'verbose',
        enableProfiling: true
      };
      console.log('[APP] Initial data loaded:', window.__APP__.initialData);
      <% } %>
    })();
  </script>

  <!-- Application bundle -->
  <script src="/js/app.bundle.js" nonce="<%= nonce %>" defer></script>
</body>
</html>
```

---

## Framework Implementations

### Next.js with TypeScript

```typescript
// types/server-data.ts
export interface UserData {
  id: number;
  name: string;
  email: string;
  permissions: string[];
}

export interface ConfigData {
  apiUrl: string;
  features: Record<string, boolean>;
}

export interface ServerData {
  user: UserData;
  config: ConfigData;
}

// utils/data-encoder.ts
export class ServerDataEncoder {
  static encode(data: unknown): string {
    return JSON.stringify(data)
      .replace(/</g, '\\u003C')
      .replace(/>/g, '\\u003E')
      .replace(/&/g, '\\u0026');
  }

  static decode<T>(encoded: string): T {
    return JSON.parse(encoded);
  }
}

// app/layout.tsx (App Router)
import { ServerDataEncoder } from '@/utils/data-encoder';
import { ServerData } from '@/types/server-data';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch data on server
  const serverData: ServerData = await fetchServerData();

  return (
    <html lang="en">
      <head>
        <script
          id="__SERVER_DATA__"
          type="application/json"
          dangerouslySetInnerHTML={{
            __html: ServerDataEncoder.encode(serverData),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

// hooks/use-server-data.ts
import { useEffect, useState } from 'react';
import { ServerData } from '@/types/server-data';
import { ServerDataEncoder } from '@/utils/data-encoder';

export function useServerData(): ServerData | null {
  const [data, setData] = useState<ServerData | null>(null);

  useEffect(() => {
    const element = document.getElementById('__SERVER_DATA__');

    if (element?.textContent) {
      try {
        const decoded = ServerDataEncoder.decode<ServerData>(
          element.textContent
        );
        setData(decoded);
      } catch (error) {
        console.error('Failed to parse server data:', error);
      }
    }
  }, []);

  return data;
}

// components/DataDisplay.tsx
'use client';

import { useServerData } from '@/hooks/use-server-data';

export function DataDisplay() {
  const serverData = useServerData();

  if (!serverData) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Welcome, {serverData.user.name}</h1>
      <p>API URL: {serverData.config.apiUrl}</p>
    </div>
  );
}
```

### Vue 3 with Composition API

```vue
<!-- ServerDataProvider.vue -->
<template>
  <div>
    <slot :data="serverData" :loading="loading" :error="error" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from 'vue';

interface ServerData {
  user: {
    id: number;
    name: string;
  };
  config: {
    apiUrl: string;
  };
}

const serverData = ref<ServerData | null>(null);
const loading = ref(true);
const error = ref<Error | null>(null);

// Provide data to child components
provide('serverData', serverData);

onMounted(() => {
  try {
    // Try to load from script tag first
    const scriptElement = document.getElementById('server-data');

    if (scriptElement?.textContent) {
      serverData.value = JSON.parse(scriptElement.textContent);
      loading.value = false;
    } else {
      // Fallback to API
      fetchFromAPI();
    }
  } catch (err) {
    error.value = err as Error;
    loading.value = false;
    console.error('Failed to load server data:', err);
  }
});

async function fetchFromAPI() {
  try {
    const response = await fetch('/api/initial-data');
    serverData.value = await response.json();
  } catch (err) {
    error.value = err as Error;
  } finally {
    loading.value = false;
  }
}
</script>

<!-- App.vue -->
<template>
  <ServerDataProvider v-slot="{ data, loading, error }">
    <div v-if="loading">Loading...</div>
    <div v-else-if="error">Error: {{ error.message }}</div>
    <div v-else>
      <h1>Welcome, {{ data.user.name }}</h1>
      <p>API URL: {{ data.config.apiUrl }}</p>
    </div>
  </ServerDataProvider>
</template>

<script setup lang="ts">
import ServerDataProvider from './ServerDataProvider.vue';
</script>
```

---

## Utility Libraries

### Universal Data Controller Library

```javascript
// data-controller.js
class UniversalDataController {
  constructor(options = {}) {
    this.options = {
      sources: ['script', 'attribute', 'meta', 'global'],
      validateSchema: options.validateSchema || false,
      schema: options.schema || null,
      fallbackUrl: options.fallbackUrl || '/api/initial-data',
      cache: options.cache !== false,
      timeout: options.timeout || 5000,
      ...options
    };

    this.data = {};
    this.metadata = {
      source: null,
      loadTime: null,
      size: null
    };
  }

  /**
   * Try to load data from multiple sources
   */
  async load() {
    const startTime = performance.now();

    for (const source of this.options.sources) {
      try {
        const data = await this.loadFromSource(source);

        if (data) {
          this.data = data;
          this.metadata.source = source;
          this.metadata.loadTime = performance.now() - startTime;
          this.metadata.size = JSON.stringify(data).length;

          if (this.options.validateSchema && this.options.schema) {
            this.validateData(data);
          }

          this.dispatchLoadEvent();
          return this.data;
        }
      } catch (error) {
        console.warn(`Failed to load from ${source}:`, error);
        continue;
      }
    }

    // All sources failed, try fallback
    return this.loadFromAPI();
  }

  /**
   * Load data from specific source
   */
  async loadFromSource(source) {
    switch (source) {
      case 'script':
        return this.loadFromScriptTag();
      case 'attribute':
        return this.loadFromDataAttributes();
      case 'meta':
        return this.loadFromMetaTags();
      case 'global':
        return this.loadFromGlobal();
      default:
        throw new Error(`Unknown source: ${source}`);
    }
  }

  /**
   * Load from script tag
   */
  loadFromScriptTag() {
    const scripts = document.querySelectorAll('script[type="application/json"]');

    for (const script of scripts) {
      if (script.id && script.id.startsWith('data-')) {
        try {
          return JSON.parse(script.textContent);
        } catch (error) {
          console.error('Failed to parse script tag:', script.id, error);
        }
      }
    }

    return null;
  }

  /**
   * Load from data attributes
   */
  loadFromDataAttributes() {
    const element = document.querySelector('[data-server-data]');

    if (!element) return null;

    const data = {};

    for (const [key, value] of Object.entries(element.dataset)) {
      if (key !== 'serverData') {
        try {
          data[key] = JSON.parse(value);
        } catch {
          data[key] = value;
        }
      }
    }

    return Object.keys(data).length > 0 ? data : null;
  }

  /**
   * Load from meta tags
   */
  loadFromMetaTags() {
    const metaTags = document.querySelectorAll('meta[name^="data-"]');

    if (metaTags.length === 0) return null;

    const data = {};

    metaTags.forEach(tag => {
      const key = tag.name.replace('data-', '');
      const content = tag.content;

      try {
        data[key] = JSON.parse(content);
      } catch {
        data[key] = content;
      }
    });

    return Object.keys(data).length > 0 ? data : null;
  }

  /**
   * Load from window global
   */
  loadFromGlobal() {
    // Check common global patterns
    const patterns = [
      '__INITIAL_DATA__',
      '__SERVER_DATA__',
      '__APP_DATA__',
      'window.__INITIAL_STATE__',
      'window.__PRELOADED_STATE__'
    ];

    for (const pattern of patterns) {
      try {
        const data = pattern.startsWith('window.')
          ? eval(pattern)
          : window[pattern];

        if (data && typeof data === 'object') {
          return data;
        }
      } catch {
        continue;
      }
    }

    return null;
  }

  /**
   * Fallback: Load from API
   */
  async loadFromAPI() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.options.timeout);

    try {
      const response = await fetch(this.options.fallbackUrl, {
        signal: controller.signal,
        credentials: 'same-origin',
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      this.data = data;
      this.metadata.source = 'api';

      return data;

    } catch (error) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }

      throw error;
    }
  }

  /**
   * Validate data against schema
   */
  validateData(data) {
    // Simple schema validation
    // In production, use a library like Joi, Yup, or AJV
    const validate = (obj, schema, path = '') => {
      for (const [key, type] of Object.entries(schema)) {
        const value = obj[key];
        const currentPath = path ? `${path}.${key}` : key;

        if (value === undefined) {
          throw new Error(`Missing required field: ${currentPath}`);
        }

        if (typeof type === 'object' && !Array.isArray(type)) {
          validate(value, type, currentPath);
        } else if (typeof value !== type) {
          throw new Error(`Type mismatch at ${currentPath}: expected ${type}, got ${typeof value}`);
        }
      }
    };

    if (this.options.schema) {
      validate(data, this.options.schema);
    }
  }

  /**
   * Dispatch custom event when data is loaded
   */
  dispatchLoadEvent() {
    const event = new CustomEvent('dataControllerLoaded', {
      detail: {
        data: this.data,
        metadata: this.metadata
      }
    });

    window.dispatchEvent(event);
  }

  /**
   * Get specific data path
   */
  get(path) {
    return path.split('.').reduce((obj, key) => obj?.[key], this.data);
  }

  /**
   * Check if data is loaded
   */
  isLoaded() {
    return Object.keys(this.data).length > 0;
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UniversalDataController;
} else {
  window.UniversalDataController = UniversalDataController;
}
```

### Usage Example

```javascript
// Initialize with options
const dataController = new UniversalDataController({
  sources: ['script', 'attribute', 'api'], // Try in order
  fallbackUrl: '/api/bootstrap',
  validateSchema: true,
  schema: {
    user: 'object',
    config: 'object'
  },
  timeout: 3000
});

// Load data
dataController.load()
  .then(data => {
    console.log('Data loaded:', data);
    console.log('Load metadata:', dataController.metadata);

    // Access specific values
    const userName = dataController.get('user.name');
    console.log('User name:', userName);
  })
  .catch(error => {
    console.error('Failed to load data:', error);
  });

// Listen for load event
window.addEventListener('dataControllerLoaded', (event) => {
  console.log('Data controller loaded:', event.detail);
});
```

---

## Testing Examples

### Unit Tests (Jest)

```javascript
// __tests__/data-encoder.test.js
const { ServerDataEncoder } = require('../utils/data-encoder');

describe('ServerDataEncoder', () => {
  describe('encode', () => {
    it('should escape script tags', () => {
      const data = { html: '</script><script>alert("XSS")</script>' };
      const encoded = ServerDataEncoder.encode(data);

      expect(encoded).not.toContain('</script>');
      expect(encoded).toContain('\\u003C/script\\u003E');
    });

    it('should escape HTML entities', () => {
      const data = { text: '&<>"' };
      const encoded = ServerDataEncoder.encode(data);

      expect(encoded).toContain('\\u0026');
      expect(encoded).toContain('\\u003C');
      expect(encoded).toContain('\\u003E');
    });

    it('should handle Unicode separators', () => {
      const data = { text: 'Line\u2028Separator\u2029End' };
      const encoded = ServerDataEncoder.encode(data);

      expect(encoded).toContain('\\u2028');
      expect(encoded).toContain('\\u2029');
    });
  });
});

// __tests__/data-controller.test.js
import { JSDOM } from 'jsdom';
import { UniversalDataController } from '../data-controller';

describe('UniversalDataController', () => {
  let dom;
  let window;
  let document;

  beforeEach(() => {
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <script type="application/json" id="data-server">
            {"user": {"id": 1, "name": "Test User"}}
          </script>
        </body>
      </html>
    `);

    window = dom.window;
    document = window.document;
    global.window = window;
    global.document = document;
  });

  it('should load data from script tag', async () => {
    const controller = new UniversalDataController({
      sources: ['script']
    });

    const data = await controller.load();

    expect(data).toEqual({
      user: { id: 1, name: 'Test User' }
    });
    expect(controller.metadata.source).toBe('script');
  });

  it('should validate schema', async () => {
    const controller = new UniversalDataController({
      sources: ['script'],
      validateSchema: true,
      schema: {
        user: 'object'
      }
    });

    await expect(controller.load()).resolves.toBeTruthy();
  });

  it('should fall back to API on failure', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ fallback: true })
    });

    const controller = new UniversalDataController({
      sources: ['nonexistent'],
      fallbackUrl: '/api/data'
    });

    const data = await controller.load();

    expect(data).toEqual({ fallback: true });
    expect(controller.metadata.source).toBe('api');
  });
});
```

---

## Security Testing

### CSP Violation Reporter

```javascript
// server/csp-reporter.js
const express = require('express');
const router = express.Router();

router.post('/csp-report', express.json({ type: 'application/csp-report' }), (req, res) => {
  const report = req.body['csp-report'];

  // Log CSP violations
  console.error('CSP Violation:', {
    documentUri: report['document-uri'],
    violatedDirective: report['violated-directive'],
    blockedUri: report['blocked-uri'],
    lineNumber: report['line-number'],
    columnNumber: report['column-number'],
    sourceFile: report['source-file']
  });

  // In production, send to monitoring service
  if (process.env.NODE_ENV === 'production') {
    // sendToMonitoring(report);
  }

  res.status(204).end();
});

module.exports = router;
```

### XSS Testing Suite

```javascript
// test/security/xss-tests.js
const xssPayloads = [
  '</script><script>alert("XSS")</script>',
  '"><script>alert("XSS")</script>',
  '<img src=x onerror="alert(\'XSS\')">',
  '<svg/onload=alert("XSS")>',
  'javascript:alert("XSS")',
  '<iframe src="javascript:alert(\'XSS\')">',
  '<body onload="alert(\'XSS\')">',
  '${alert("XSS")}',
  '{{constructor.constructor("alert(1)")()}}',
];

describe('XSS Prevention', () => {
  xssPayloads.forEach(payload => {
    it(`should safely encode payload: ${payload.substring(0, 30)}...`, () => {
      const encoded = ServerDataEncoder.encode({ data: payload });

      // Check that dangerous characters are encoded
      expect(encoded).not.toContain('</script>');
      expect(encoded).not.toContain('<img');
      expect(encoded).not.toContain('<svg');
      expect(encoded).not.toContain('javascript:');

      // Verify it can be safely parsed
      const decoded = JSON.parse(encoded);
      expect(decoded.data).toBe(payload);
    });
  });
});
```

This comprehensive set of production-ready code examples provides secure, performant, and maintainable implementations of cross-controller patterns for passing server data to client-side JavaScript.