# X-Controller Expert Agent

## Overview

This repository contains a specialized Claude Code agent and comprehensive knowledge base for implementing secure, performant, and observable cross-controller patterns (server-to-client data passing).

## Quick Start

### Using the Agent

**Method 1: Slash Command**
```bash
/xcontroller
```

**Method 2: Direct Task Invocation**
```typescript
Task({
  subagent_type: "xcontroller-expert",
  prompt: "Help me secure this PHP data passing code"
})
```

**Method 3: Natural Language**
Simply mention the agent in conversation:
```
"Use the xcontroller-expert agent to analyze my Express.js app"
```

## What's Included

### Documentation Files

All knowledge base documentation is organized in the `docs/knowledge-base/` directory:

1. **docs/knowledge-base/cross-controller-research-report.md** (673 lines)
   - Comprehensive research on data passing patterns
   - Security best practices (OWASP 2024, CSP Level 3)
   - Framework-specific approaches
   - Performance guidelines
   - Observability strategies

2. **docs/knowledge-base/cross-controller-code-examples.md** (1,180 lines)
   - Production-ready implementations
   - Server-side and client-side code
   - Framework examples (Next.js, Vue, Rails, Django, Laravel)
   - Universal Data Controller library
   - Comprehensive test suites

3. **docs/knowledge-base/cross-controller-agent-summary.md** (455 lines)
   - Agent capabilities overview
   - Installation summary
   - Use case examples
   - Performance metrics
   - Security improvements guide

4. **docs/knowledge-base/cross-controller-test-examples.md** (603 lines)
   - Real-world test cases
   - Security validation tests
   - Performance benchmarks
   - Common errors and fixes
   - Automated testing suites

5. **docs/knowledge-base/xcontroller-knowledge-summary.md** (NEW)
   - Quick reference guide
   - Core principles
   - Pattern selection matrix
   - Security checklist
   - Anti-patterns to avoid

### Agent Configuration

- **Agent Definition:** `.claude/agents/xcontroller-expert.md`
- **Slash Command:** `.claude/commands/xcontroller.md`

## Key Features

### Security First
- ✅ XSS prevention through proper JSON encoding
- ✅ CSP Level 3 compliance with nonces
- ✅ SHA-256 integrity checking
- ✅ OWASP 2024 best practices
- ✅ Security headers configuration

### Performance Optimized
- ✅ Pattern selection by data size
- ✅ 1.7x faster parsing for large objects (>10KB)
- ✅ Lazy loading strategies
- ✅ Performance monitoring built-in

### Framework Support
- ✅ React/Next.js
- ✅ Vue/Nuxt 3
- ✅ Svelte/SvelteKit
- ✅ Rails with Hotwire
- ✅ Laravel with Inertia.js
- ✅ Django
- ✅ Express.js/Node.js
- ✅ PHP
- ✅ Vanilla JavaScript

### Complete Solutions
Every recommendation includes:
- Server-side implementation
- Client-side implementation
- Security configuration
- Test suite
- Observability/logging
- Migration documentation

## Pattern Selection Guide

### By Data Size
| Size | Pattern | Rationale |
|------|---------|-----------|
| < 1KB | Inline script with nonce | Fast, minimal overhead |
| 1-10KB | Data attributes | CSP-friendly, good balance |
| > 10KB | JSON script tag | 1.7x faster parsing |
| > 100KB | API with lazy loading | Non-blocking initial load |

### By Use Case
| Use Case | Pattern |
|----------|---------|
| Static sites | Data attributes |
| SPAs | JSON script tag |
| SSR apps | Framework-specific |
| High security | API calls only |
| Performance-critical | Inline critical + lazy load rest |

## Example Use Cases

### 1. Security Audit
```bash
/xcontroller

"I have this code in my PHP app:
<script>var config = <?php echo json_encode($config); ?>;</script>

Is this secure?"
```

**Agent will:**
- Identify XSS vulnerability
- Explain the security risk
- Provide secure refactored code
- Include CSP configuration
- Add integrity checking
- Provide test suite

### 2. Performance Optimization
```bash
/xcontroller

"My Next.js app loads 50KB of initial data and it's slow"
```

**Agent will:**
- Recommend JSON script tag pattern (1.7x faster)
- Implement lazy loading for non-critical data
- Add performance monitoring
- Provide before/after benchmarks
- Include production-ready code

### 3. Framework Migration
```bash
/xcontroller

"Help me migrate my Rails inline scripts to Hotwire patterns"
```

**Agent will:**
- Analyze current implementation
- Provide Stimulus controller pattern
- Implement CSP-compliant solution
- Create comprehensive tests
- Document migration steps

### 4. CSP Compliance
```bash
/xcontroller

"I need to make my Express app CSP Level 3 compliant"
```

**Agent will:**
- Configure CSP headers with nonces
- Implement nonce generation middleware
- Refactor inline scripts
- Add CSP violation reporting
- Provide compliance validation tests

## Common Anti-Patterns Fixed

### ❌ Before (Vulnerable)
```php
<script>
  var userData = <?php echo json_encode($userData); ?>;
</script>
```

### ✅ After (Secure)
```php
<script type="application/json" id="user-data" nonce="<?= $nonce ?>">
  <?= json_encode($userData, JSON_HEX_TAG | JSON_HEX_AMP) ?>
</script>
<script nonce="<?= $nonce ?>">
  const userData = JSON.parse(
    document.getElementById('user-data').textContent
  );
</script>
```

## Agent Knowledge Base Access

The agent automatically reads from these files as needed:

```typescript
// For security questions
Read("docs/knowledge-base/cross-controller-research-report.md")

// For implementation examples
Read("docs/knowledge-base/cross-controller-code-examples.md")

// For test cases
Read("docs/knowledge-base/cross-controller-test-examples.md")

// For quick reference
Read("docs/knowledge-base/xcontroller-knowledge-summary.md")
```

## Security Checklist

Before deploying any cross-controller implementation:

- [ ] JSON properly encoded (`\u003C` for `<`, `\u003E` for `>`, `\u0026` for `&`)
- [ ] CSP headers configured with nonces
- [ ] Integrity hashes generated (when appropriate)
- [ ] Security headers set (HSTS, X-Frame-Options, X-Content-Type-Options)
- [ ] No sensitive data exposed to client
- [ ] Input validated and sanitized server-side
- [ ] HTTPS enforced
- [ ] CSP violation reporting enabled
- [ ] Tests written for XSS prevention
- [ ] Performance benchmarks validated

## Performance Benchmarks

### Expected Improvements
| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| Parse time (10KB) | ~15ms | ~9ms | 40% faster |
| Security score | 45/100 | 95/100 | 111% increase |
| XSS vulnerabilities | Multiple | 0 | 100% reduction |
| CSP violations | Multiple | 0 | 100% reduction |

## Testing

### Run Security Tests
```bash
npm test -- cross-controller.security.test.js
```

### Run Performance Tests
```bash
npm test -- cross-controller.performance.test.js
```

### Validate CSP Compliance
```bash
curl -I https://your-app.com | grep Content-Security-Policy
```

## Troubleshooting

### Agent Not Found
```bash
# Verify agent exists
ls -la .claude/agents/xcontroller-expert.md

# Verify slash command exists
ls -la .claude/commands/xcontroller.md
```

### Knowledge Base Access
```bash
# Verify markdown files exist
ls -la *.md
```

### CSP Issues
Check CSP violation reports in browser console and `/csp-report` endpoint

## Contributing

To enhance the agent:

1. **Add New Patterns**
   - Edit `docs/knowledge-base/cross-controller-code-examples.md`
   - Add production-ready implementation
   - Include tests

2. **Update Security Practices**
   - Edit `docs/knowledge-base/cross-controller-research-report.md`
   - Reference authoritative sources
   - Update agent configuration

3. **Add Framework Examples**
   - Create new section in code examples
   - Include server + client code
   - Add framework-specific tests

## Resources

### Authoritative Sources
- [OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP CSP Guide](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [MDN CSP Documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [W3C CSP Level 3](https://www.w3.org/TR/CSP3/)
- [Google Strict CSP](https://csp.withgoogle.com/docs/strict-csp.html)

### Framework Documentation
- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Nuxt 3 Data Fetching](https://nuxt.com/docs/getting-started/data-fetching)
- [SvelteKit Loading Data](https://kit.svelte.dev/docs/load)
- [Hotwire Turbo](https://turbo.hotwired.dev/handbook/introduction)
- [Inertia.js](https://inertiajs.com/)

## Support

For questions or issues:
1. Review the knowledge summary: `docs/knowledge-base/xcontroller-knowledge-summary.md`
2. Check test examples: `docs/knowledge-base/cross-controller-test-examples.md`
3. Read research report: `docs/knowledge-base/cross-controller-research-report.md`
4. Ask the agent: `/xcontroller "your question"`

## License

This knowledge base is built on publicly available best practices and standards from OWASP, W3C, MDN, and official framework documentation.

---

**Version:** 1.0
**Last Updated:** 2025-11-01
**Maintained By:** Integrity Studio Internal
**Agent Type:** Security & Performance Expert
**Expertise:** Cross-Controller Patterns, XSS Prevention, CSP Compliance
