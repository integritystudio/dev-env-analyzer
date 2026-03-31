/**
 * Security Analyzer for XSS and Data Passing Vulnerabilities
 */

export interface SecurityIssue {
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  description: string;
  line?: number;
  code?: string;
  fix: string;
}

export interface AnalysisResult {
  safe: boolean;
  score: number; // 0-100
  issues: SecurityIssue[];
  recommendations: string[];
}

export function analyzeCode(code: string, language: string = 'javascript'): AnalysisResult {
  const issues: SecurityIssue[] = [];
  const recommendations: string[] = [];

  // Check for common XSS vulnerabilities
  checkXssVulnerabilities(code, issues);

  // Check for insecure data passing patterns
  checkDataPassingPatterns(code, issues);

  // Check for missing security headers
  checkSecurityHeaders(code, issues);

  // Check for CSP violations
  checkCspCompliance(code, issues);

  // Generate recommendations
  generateRecommendations(issues, recommendations);

  // Calculate security score
  const score = calculateScore(issues);

  return {
    safe: issues.filter(i => i.severity === 'critical' || i.severity === 'high').length === 0,
    score,
    issues,
    recommendations
  };
}

function checkXssVulnerabilities(code: string, issues: SecurityIssue[]) {
  // Check for unescaped JSON injection
  const jsonInjectionPatterns = [
    /echo\s+json_encode\s*\([^)]+\)\s*;?\s*(?!.*replace)/gi,
    /\$\{[^}]*json_encode/gi,
    /<script[^>]*>.*?json_encode.*?<\/script>/gis,
    /var\s+\w+\s*=\s*<\?php.*?json_encode/gi
  ];

  jsonInjectionPatterns.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches) {
      issues.push({
        severity: 'critical',
        type: 'XSS - Unescaped JSON Injection',
        description: 'JSON data is being injected into HTML without proper encoding. This can lead to XSS attacks.',
        code: matches[0],
        fix: 'Use proper JSON encoding: json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) or use a <script type="application/json"> tag'
      });
    }
  });

  // Check for dangerouslySetInnerHTML
  if (code.includes('dangerouslySetInnerHTML')) {
    issues.push({
      severity: 'high',
      type: 'XSS - dangerouslySetInnerHTML',
      description: 'Using dangerouslySetInnerHTML can lead to XSS if the content contains user input',
      fix: 'Avoid dangerouslySetInnerHTML. Use text content or sanitize HTML with DOMPurify'
    });
  }

  // Check for v-html in Vue
  if (code.match(/v-html\s*=\s*["'][^"']*["']/)) {
    issues.push({
      severity: 'high',
      type: 'XSS - Vue v-html',
      description: 'v-html directive can execute arbitrary HTML/JavaScript',
      fix: 'Use text interpolation {{ }} instead of v-html for user data'
    });
  }

  // Check for innerHTML assignments
  if (code.match(/\.innerHTML\s*=\s*[^;]+;/g)) {
    issues.push({
      severity: 'medium',
      type: 'XSS - innerHTML Assignment',
      description: 'Direct innerHTML assignment can lead to XSS if content is not properly sanitized',
      fix: 'Use textContent or properly sanitize HTML before assignment'
    });
  }

  // Check for eval usage
  if (code.match(/\beval\s*\(/g)) {
    issues.push({
      severity: 'critical',
      type: 'XSS - eval() Usage',
      description: 'eval() can execute arbitrary code and should never be used with user input',
      fix: 'Remove eval() usage. Use JSON.parse() for parsing JSON'
    });
  }
}

function checkDataPassingPatterns(code: string, issues: SecurityIssue[]) {
  // Check for exposed sensitive data
  const sensitivePatterns = [
    /(?:api[_-]?key|apikey|api[_-]?secret|password|secret|private[_-]?key|db[_-]?pass|token)\s*[:=]\s*["'][^"']+["']/gi
  ];

  sensitivePatterns.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches && (code.includes('window.') || code.includes('data-'))) {
      issues.push({
        severity: 'critical',
        type: 'Security - Sensitive Data Exposure',
        description: 'Sensitive data (API keys, passwords, secrets) is being exposed to the client',
        code: matches[0].replace(/["'][^"']+["']/, '"***"'), // Redact the actual value
        fix: 'Never send sensitive data to the client. Keep secrets server-side only'
      });
    }
  });

  // Check for missing JSON encoding in inline scripts
  if (code.match(/<script[^>]*>.*?\{.*?<\/script>/is) && !code.includes('\\u003C')) {
    issues.push({
      severity: 'high',
      type: 'Security - Missing JSON Encoding',
      description: 'JSON data in inline scripts is not properly encoded',
      fix: 'Encode < as \\u003C, > as \\u003E, and & as \\u0026'
    });
  }
}

function checkSecurityHeaders(code: string, issues: SecurityIssue[]) {
  const requiredHeaders = [
    { name: 'Content-Security-Policy', severity: 'high' as const },
    { name: 'X-Content-Type-Options', severity: 'medium' as const },
    { name: 'X-Frame-Options', severity: 'medium' as const },
    { name: 'Strict-Transport-Security', severity: 'low' as const }
  ];

  requiredHeaders.forEach(header => {
    if (!code.includes(header.name) && !code.includes(header.name.toLowerCase())) {
      issues.push({
        severity: header.severity,
        type: `Security Header Missing - ${header.name}`,
        description: `${header.name} header is not set`,
        fix: `Set ${header.name} header in your server configuration`
      });
    }
  });
}

function checkCspCompliance(code: string, issues: SecurityIssue[]) {
  // Check for inline scripts without nonces
  const inlineScriptPattern = /<script[^>]*>(?!.*nonce)/gi;
  const hasInlineScripts = code.match(inlineScriptPattern);

  if (hasInlineScripts && !code.includes('Content-Security-Policy')) {
    issues.push({
      severity: 'high',
      type: 'CSP - Inline Scripts Without Nonces',
      description: 'Inline scripts are used without CSP nonces, making the app vulnerable to script injection',
      fix: 'Add nonce attributes to inline scripts and configure CSP headers with nonce support'
    });
  }

  // Check for unsafe-inline or unsafe-eval in CSP
  if (code.includes("'unsafe-inline'") || code.includes("'unsafe-eval'")) {
    issues.push({
      severity: 'high',
      type: 'CSP - Unsafe Directives',
      description: "CSP contains 'unsafe-inline' or 'unsafe-eval' which weakens security",
      fix: "Remove 'unsafe-inline' and 'unsafe-eval' from CSP. Use nonces for inline scripts"
    });
  }
}

function generateRecommendations(issues: SecurityIssue[], recommendations: string[]) {
  const hasXss = issues.some(i => i.type.includes('XSS'));
  const hasCsp = issues.some(i => i.type.includes('CSP'));
  const hasSensitiveData = issues.some(i => i.type.includes('Sensitive Data'));

  if (hasXss) {
    recommendations.push('Implement proper JSON encoding for all server-to-client data passing');
    recommendations.push('Use <script type="application/json"> tags for embedding data');
    recommendations.push('Review OWASP XSS Prevention Cheat Sheet');
  }

  if (hasCsp) {
    recommendations.push('Implement CSP Level 3 with nonces');
    recommendations.push('Use cryptographically secure nonce generation');
    recommendations.push('Configure CSP violation reporting');
  }

  if (hasSensitiveData) {
    recommendations.push('Audit all client-side code for sensitive data exposure');
    recommendations.push('Move secrets to server-side environment variables');
    recommendations.push('Use server-side APIs for sensitive operations');
  }

  if (issues.length === 0) {
    recommendations.push('Code follows security best practices');
    recommendations.push('Consider adding automated security testing');
  } else {
    recommendations.push('Run automated security scans regularly');
    recommendations.push('Implement security testing in CI/CD pipeline');
  }
}

function calculateScore(issues: SecurityIssue[]): number {
  let score = 100;

  issues.forEach(issue => {
    switch (issue.severity) {
      case 'critical':
        score -= 25;
        break;
      case 'high':
        score -= 15;
        break;
      case 'medium':
        score -= 8;
        break;
      case 'low':
        score -= 3;
        break;
    }
  });

  return Math.max(0, score);
}

export function validateImplementation(code: string): {
  valid: boolean;
  checklist: Array<{ item: string; passed: boolean; details?: string }>;
} {
  const checklist = [
    {
      item: 'CSP headers with nonces configured',
      passed: code.includes('Content-Security-Policy') && code.includes('nonce')
    },
    {
      item: 'JSON encoding with proper escaping',
      passed: code.includes('\\u003C') || code.includes('JSON_HEX_TAG')
    },
    {
      item: 'HTTPS enforced',
      passed: code.includes('Strict-Transport-Security') || code.includes('https')
    },
    {
      item: 'Security headers set',
      passed: code.includes('X-Content-Type-Options') || code.includes('X-Frame-Options')
    },
    {
      item: 'No sensitive data exposed',
      passed: !code.match(/(?:api[_-]?key|password|secret).*?window\./i)
    },
    {
      item: 'No dangerouslySetInnerHTML with user data',
      passed: !code.includes('dangerouslySetInnerHTML')
    },
    {
      item: 'No v-html with untrusted data',
      passed: !code.includes('v-html')
    },
    {
      item: 'No eval() usage',
      passed: !code.includes('eval(')
    }
  ];

  const passedCount = checklist.filter(item => item.passed).length;
  const valid = passedCount === checklist.length;

  return { valid, checklist };
}
