---
name: repomix-expertise
description: Prompt patterns and best practices for using Repomix with AI models for code analysis, review, and documentation tasks
---

# Repomix Expertise: Prompt Patterns & Best Practices

Structured prompt patterns for leveraging Repomix-packed codebases with AI models.

## When to Use

Use this skill when:
- Analyzing packed repositories with clear objectives
- Generating documentation from codebase snapshots
- Conducting code reviews (architecture, security, performance)
- Identifying patterns and improvement opportunities

## Core Prompt Patterns

### 1. Architecture Review

**Objective**: Evaluate overall structure and identify architectural issues

```
Analyze this codebase's architecture:

1. Overall Structure Assessment
   - Project organization and directory patterns
   - Core components and their relationships
   - Module separation and dependencies

2. Architectural Patterns
   - Design patterns in use
   - Consistency across the codebase
   - Layer separation (if applicable)

3. Potential Issues
   - Circular dependencies
   - Tight coupling concerns
   - Scaling limitations
   - Pattern violations

4. Recommendations
   - Specific improvements with rationale
   - Priority (high/medium/low)
   - Effort estimate (rough)

Format: Markdown with code examples from the repository where relevant.
```

### 2. Security Review

**Objective**: Identify vulnerabilities and security concerns

```
Conduct a security assessment of this codebase:

1. Input Validation
   - User input handling
   - Data sanitization practices
   - Injection vulnerabilities

2. Authentication & Authorization
   - Auth mechanism implementation
   - Permission enforcement
   - Token/secret handling

3. Data Protection
   - Sensitive data in logs/configs
   - Encryption implementation
   - Privacy concerns

4. Dependencies
   - Known vulnerabilities
   - Outdated packages
   - Unnecessary dependencies

5. Security Issues Found
   - Issue description
   - Severity (critical/high/medium/low)
   - Location (files/lines)
   - Mitigation steps

Format: Prioritized list with code examples.
```

### 3. Performance Review

**Objective**: Assess and optimize performance characteristics

```
Analyze the performance profile of this codebase:

1. Bottleneck Identification
   - Computationally expensive operations
   - Inefficient algorithms or patterns
   - Unnecessary iterations or recursion

2. Resource Usage
   - Memory management issues
   - Unbounded data structures
   - Cache opportunities

3. External Call Patterns
   - API call frequency and batching
   - Network optimization opportunities
   - Caching strategy gaps

4. Optimization Recommendations
   - Specific change with estimated impact
   - Before/after comparison
   - Implementation complexity

Format: Markdown with code snippets and metrics.
```

### 4. Test Coverage Analysis

**Objective**: Identify gaps in test coverage

```
Evaluate test coverage for this codebase:

1. Coverage Assessment
   - Current coverage percentage (if measurable)
   - High-coverage areas
   - Low-coverage areas

2. Critical Path Testing
   - Core functionality covered
   - Edge cases tested
   - Error scenarios

3. Gap Analysis
   - Untested code paths
   - Missing unit tests
   - Missing integration tests
   - Missing E2E tests

4. Recommendations
   - High-priority areas to test
   - Test type needed
   - Estimated effort

Format: Structured list with file references.
```

### 5. Code Quality & Maintainability

**Objective**: Assess code quality across the codebase

```
Evaluate code quality:

1. Code Complexity
   - Overly complex functions (>50 lines, high cyclomatic complexity)
   - Deeply nested logic
   - Code duplication

2. Naming & Readability
   - Unclear variable/function names
   - Inconsistent naming conventions
   - Missing or poor documentation

3. Design Issues
   - God objects/functions
   - Tight coupling
   - Poor separation of concerns

4. Maintainability Score
   - Overall assessment
   - Key improvement areas
   - Quick wins vs long-term improvements

Format: Prioritized recommendations with code examples.
```

### 6. Dependency Analysis

**Objective**: Audit and optimize project dependencies

```
Analyze project dependencies:

1. Dependency Audit
   - Total count and breakdown
   - Known vulnerabilities
   - Outdated packages

2. Necessity Review
   - Unused dependencies
   - Redundant packages
   - Better alternatives

3. Dependency Health
   - Maintenance status of key deps
   - Community adoption
   - License compliance

4. Recommendations
   - Remove unnecessary deps
   - Update strategy
   - Replacement suggestions

Format: Markdown tables and lists.
```

## Best Practices for Claude

**Format**: Use XML for structured output with important instructions at the end

**Context Level**: Specify your expertise context
- Specify the system/language you're evaluating
- Mention any constraints (legacy systems, frameworks, etc.)
- Call out what matters most for your use case

**Response Structure**: Define desired format upfront
- Use consistent markdown headers
- Include code examples with file paths
- Provide actionable recommendations

**Scope Clarity**: Be explicit about analysis boundaries
- Specify if reviewing all files or specific areas
- Call out excluded/ignored files if relevant
- Define "success criteria" for the analysis

## Common Use Cases

| Task | Pattern | Key Points |
|------|---------|-----------|
| Pre-PR Review | Architecture Review | Catch structural issues early |
| Security Audit | Security Review | Focus on threat models |
| Performance Tuning | Performance Review | Quantify impact estimates |
| Tech Debt Assessment | Code Quality | Prioritize by impact |
| Dependency Cleanup | Dependency Analysis | Reduce attack surface |
| Documentation | Use results for API docs | Extract from review findings |

## Tips for Better Results

1. **Be Specific**: Include clear objectives and evaluation criteria
2. **Set Context**: Mention your expertise level and concerns
3. **Request Format**: Define response structure upfront (lists, tables, code blocks)
4. **Highlight Priorities**: Call out what matters most for your use case
5. **Include File Paths**: Request code examples with full paths for easy navigation

## Integration with Repomix Output

When using with repomix-packed outputs:

- **Search Files**: Use `## File: <path>` pattern in files.md
- **Check Structure**: Reference project-structure.md for organization
- **Find Patterns**: Grep for function/class names across files.md
- **Understand Stack**: Consult tech-stack.md for technology details

---

**Reference**: [Repomix Prompt Examples](https://repomix.com/guide/prompt-examples)
