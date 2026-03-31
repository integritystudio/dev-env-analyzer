#!/usr/bin/env node

/**
 * XControllers MCP Server
 * Provides tools for secure server-to-client data passing patterns
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import * as Sentry from '@sentry/node';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { analyzeCode, validateImplementation } from './analyzer.js';
import { generateSecureCode, generateCspConfig } from './generators.js';
import { patterns, recommendPattern, securityChecklist, antiPatterns } from './patterns.js';

function initSentry(): void {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT || 'development',
  });
}

const server = new Server(
  {
    name: 'xcontrollers-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
const tools: Tool[] = [
  {
    name: 'analyze_code',
    description: 'Analyze code for XSS vulnerabilities and insecure data passing patterns',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'The code to analyze for security issues',
        },
        language: {
          type: 'string',
          description: 'Programming language (javascript, typescript, php, python)',
          default: 'javascript',
        },
      },
      required: ['code'],
    },
  },
  {
    name: 'recommend_pattern',
    description: 'Recommend the best xcontroller pattern based on requirements',
    inputSchema: {
      type: 'object',
      properties: {
        dataSize: {
          type: 'number',
          description: 'Size of data in bytes',
        },
        framework: {
          type: 'string',
          description: 'Framework being used (react, vue, next.js, nuxt, etc.)',
        },
        security: {
          type: 'string',
          description: 'Security level required',
          enum: ['standard', 'high', 'maximum'],
          default: 'standard',
        },
        hasBuildTools: {
          type: 'boolean',
          description: 'Whether the project has build tools',
          default: true,
        },
      },
      required: ['dataSize'],
    },
  },
  {
    name: 'generate_secure_code',
    description: 'Generate secure implementation code for a specific pattern',
    inputSchema: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          description: 'Pattern to implement',
          enum: ['jsonScriptTag', 'dataAttributes', 'windowGlobal'],
        },
        framework: {
          type: 'string',
          description: 'Server framework (express, fastify, koa, etc.)',
          default: 'express',
        },
        includeTests: {
          type: 'boolean',
          description: 'Include test suite',
          default: true,
        },
        includeCsp: {
          type: 'boolean',
          description: 'Include CSP configuration',
          default: true,
        },
      },
      required: ['pattern'],
    },
  },
  {
    name: 'validate_implementation',
    description: 'Validate an implementation against security checklist',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Code to validate',
        },
      },
      required: ['code'],
    },
  },
  {
    name: 'generate_csp_config',
    description: 'Generate Content Security Policy configuration',
    inputSchema: {
      type: 'object',
      properties: {
        nonces: {
          type: 'boolean',
          description: 'Use nonces for inline scripts',
          default: true,
        },
        strictDynamic: {
          type: 'boolean',
          description: 'Use strict-dynamic directive',
          default: false,
        },
        reportUri: {
          type: 'string',
          description: 'URI for CSP violation reports',
        },
      },
    },
  },
  {
    name: 'list_patterns',
    description: 'List all available xcontroller patterns with details',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'list_anti_patterns',
    description: 'List common anti-patterns to avoid',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_security_checklist',
    description: 'Get the complete security checklist',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

// Handle list_tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle call_tool request
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'analyze_code': {
        const { code, language = 'javascript' } = args as {
          code: string;
          language?: string;
        };

        const result = analyzeCode(code, language);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  summary: {
                    safe: result.safe,
                    securityScore: result.score,
                    totalIssues: result.issues.length,
                    criticalIssues: result.issues.filter(i => i.severity === 'critical').length,
                    highIssues: result.issues.filter(i => i.severity === 'high').length,
                  },
                  issues: result.issues,
                  recommendations: result.recommendations,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'recommend_pattern': {
        const { dataSize, framework, security, hasBuildTools } = args as {
          dataSize: number;
          framework?: string;
          security?: 'standard' | 'high' | 'maximum';
          hasBuildTools?: boolean;
        };

        const pattern = recommendPattern({
          dataSize,
          framework,
          security,
          hasBuildTools,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  recommendedPattern: pattern.name,
                  details: pattern,
                  reasoning: [
                    `Data size: ${dataSize} bytes`,
                    `Framework: ${framework || 'generic'}`,
                    `Security level: ${security || 'standard'}`,
                    `Build tools: ${hasBuildTools ? 'yes' : 'no'}`,
                  ],
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'generate_secure_code': {
        const { pattern, framework, includeTests, includeCsp } = args as {
          pattern: string;
          framework?: string;
          includeTests?: boolean;
          includeCsp?: boolean;
        };

        const code = generateSecureCode({
          pattern,
          framework,
          includeTests,
          includeCsp,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  pattern,
                  files: {
                    server: code.server,
                    client: code.client,
                    ...(code.csp && { csp: code.csp }),
                    ...(code.tests && { tests: code.tests }),
                  },
                  instructions: [
                    '1. Copy the server-side code to your backend',
                    '2. Copy the client-side code to your frontend',
                    '3. If CSP code is provided, add it to your server middleware',
                    '4. If tests are provided, add them to your test suite',
                    '5. Test thoroughly before deploying',
                  ],
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'validate_implementation': {
        const { code } = args as { code: string };

        const result = validateImplementation(code);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  valid: result.valid,
                  passedChecks: result.checklist.filter(c => c.passed).length,
                  totalChecks: result.checklist.length,
                  checklist: result.checklist,
                  recommendation: result.valid
                    ? 'Implementation passes all security checks'
                    : 'Please address the failed checks before deploying',
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'generate_csp_config': {
        const { nonces, strictDynamic, reportUri } = args as {
          nonces?: boolean;
          strictDynamic?: boolean;
          reportUri?: string;
        };

        const csp = generateCspConfig({
          nonces: nonces ?? true,
          strictDynamic,
          reportUri,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  csp,
                  usage: 'Add this to your Content-Security-Policy header',
                  note: 'Replace {NONCE} with your generated nonce value',
                  example: `res.setHeader('Content-Security-Policy', csp.replace('{NONCE}', nonce));`,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'list_patterns': {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ patterns }, null, 2),
            },
          ],
        };
      }

      case 'list_anti_patterns': {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ antiPatterns }, null, 2),
            },
          ],
        };
      }

      case 'get_security_checklist': {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  checklist: securityChecklist,
                  description:
                    'Complete this checklist before deploying any cross-controller implementation',
                },
                null,
                2
              ),
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: 'text',
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error executing tool: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  initSentry();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('XControllers MCP Server running on stdio');
}

main().catch((error) => {
  Sentry.captureException(error);
  console.error('Fatal error:', error);
  process.exit(1);
});
