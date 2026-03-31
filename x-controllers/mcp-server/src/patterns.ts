/**
 * XControllers Pattern Definitions
 * Based on comprehensive research from the xcontrollers knowledge base
 */

export interface Pattern {
  name: string;
  description: string;
  useCases: string[];
  dataSize: { min: number; max: number };
  security: string[];
  performance: string;
  frameworks: string[];
}

export const patterns: Record<string, Pattern> = {
  dataAttributes: {
    name: 'Data Attributes Pattern',
    description: 'Store data in data-* attributes on HTML elements',
    useCases: [
      'Static sites with no build tools',
      'Progressive enhancement',
      'Small to medium data (< 10KB)',
      'Framework initialization data'
    ],
    dataSize: { min: 0, max: 10240 }, // 10KB
    security: [
      'CSP-friendly (no inline scripts needed)',
      'Automatic HTML entity encoding',
      'Clean separation of data and behavior'
    ],
    performance: 'Good for data < 10KB',
    frameworks: ['Vanilla JS', 'jQuery', 'Alpine.js', 'Stimulus']
  },

  jsonScriptTag: {
    name: 'JSON Script Tag Pattern',
    description: 'Embed JSON in <script type="application/json"> tags',
    useCases: [
      'SPAs with larger initial data',
      'Server-side rendered apps',
      'Data > 10KB (1.7x faster parsing)',
      'Framework-agnostic implementations'
    ],
    dataSize: { min: 1024, max: 102400 }, // 1KB - 100KB
    security: [
      'Requires proper JSON encoding (\\u003C, \\u003E, \\u0026)',
      'No script execution risk',
      'CSP-compliant',
      'Optional SHA-256 integrity checking'
    ],
    performance: '1.7x faster than alternatives for data > 10KB',
    frameworks: ['React', 'Vue', 'Angular', 'Svelte', 'Universal']
  },

  windowGlobal: {
    name: 'Window Global with Nonce Pattern',
    description: 'Assign data to window object with CSP nonce',
    useCases: [
      'Legacy application migration',
      'Quick prototyping',
      'Small configuration data',
      'When framework not yet loaded'
    ],
    dataSize: { min: 0, max: 10240 }, // 10KB
    security: [
      'Requires CSP nonce',
      'Must encode < > & characters',
      'Proper Content-Type headers',
      'HTTPS required'
    ],
    performance: 'Fast for small data, but pollutes global scope',
    frameworks: ['Vanilla JS', 'Legacy apps']
  },

  apiCall: {
    name: 'Separate API Call Pattern',
    description: 'Fetch data via dedicated API endpoint after page load',
    useCases: [
      'Very large data (> 100KB)',
      'High security requirements',
      'Non-critical data',
      'Lazy loading scenarios'
    ],
    dataSize: { min: 102400, max: Infinity }, // > 100KB
    security: [
      'Maximum security isolation',
      'Full authentication/authorization',
      'Rate limiting',
      'Audit trail',
      'CORS protection'
    ],
    performance: 'Non-blocking initial load, but requires extra network request',
    frameworks: ['All modern frameworks']
  },

  frameworkSpecific: {
    name: 'Framework-Specific Pattern',
    description: 'Use framework built-in data passing mechanisms',
    useCases: [
      'New applications',
      'Full SSR/SSG control',
      'Optimized hydration',
      'Framework best practices'
    ],
    dataSize: { min: 0, max: Infinity },
    security: [
      'Framework handles serialization',
      'Built-in XSS protection',
      'Automatic encoding',
      'Streaming support (some frameworks)'
    ],
    performance: 'Optimized by framework team',
    frameworks: ['Next.js', 'Nuxt', 'SvelteKit', 'Remix', 'Astro']
  }
};

export const antiPatterns = [
  {
    name: 'Unescaped JSON Injection',
    example: '<script>var data = <?php echo json_encode($data); ?>;</script>',
    risk: 'XSS vulnerability - can execute arbitrary JavaScript',
    fix: 'Use JSON script tag or proper encoding'
  },
  {
    name: 'dangerouslySetInnerHTML with user data',
    example: '<div dangerouslySetInnerHTML={{ __html: userData }} />',
    risk: 'Direct XSS vulnerability',
    fix: 'Never use with untrusted data, use text content instead'
  },
  {
    name: 'v-html with untrusted data',
    example: '<div v-html="userData"></div>',
    risk: 'XSS vulnerability in Vue apps',
    fix: 'Use text interpolation {{ userData }} instead'
  },
  {
    name: 'Exposing sensitive data to client',
    example: 'window.__CONFIG__ = { apiKey: "secret123" }',
    risk: 'Credential exposure, security breach',
    fix: 'Never send sensitive data to client, use server-side only'
  },
  {
    name: 'No CSP headers',
    example: 'Running inline scripts without CSP nonces',
    risk: 'Vulnerable to script injection attacks',
    fix: 'Implement CSP Level 3 with nonces'
  }
];

export function recommendPattern(requirements: {
  dataSize: number;
  framework?: string;
  security?: 'standard' | 'high' | 'maximum';
  hasBuildTools?: boolean;
}): Pattern {
  const { dataSize, framework, security, hasBuildTools } = requirements;

  // Maximum security always uses API calls
  if (security === 'maximum') {
    return patterns.apiCall;
  }

  // Very large data always uses API calls
  if (dataSize > 100 * 1024) {
    return patterns.apiCall;
  }

  // Framework-specific patterns for modern frameworks
  if (framework && ['next.js', 'nuxt', 'sveltekit', 'remix', 'astro'].includes(framework.toLowerCase())) {
    return patterns.frameworkSpecific;
  }

  // JSON script tag for medium to large data
  if (dataSize > 10 * 1024) {
    return patterns.jsonScriptTag;
  }

  // Data attributes for small data without build tools
  if (dataSize <= 10 * 1024 && !hasBuildTools) {
    return patterns.dataAttributes;
  }

  // Default to JSON script tag (most versatile)
  return patterns.jsonScriptTag;
}

export const securityChecklist = [
  'CSP headers with nonces configured',
  'JSON encoding with JSON_HEX_TAG or equivalent',
  'HTTPS everywhere',
  'Security headers set (HSTS, X-Frame-Options, X-Content-Type-Options)',
  'User inputs sanitized server-side',
  'JSON schema validated after parsing',
  'Integrity hashes generated and verified (optional)',
  'No sensitive data exposed to client',
  'CSP violation reporting enabled',
  'Rate limiting on data endpoints',
  'CORS properly configured'
];
