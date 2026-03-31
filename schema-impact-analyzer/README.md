# Schema Impact Analyzer

A comprehensive tool for analyzing Schema.org structured data implementation and its impact on SEO, LLM compatibility, and website performance.

## Overview

The Schema Impact Analyzer is a Node.js-based tool that evaluates websites' Schema.org markup implementation across three critical dimensions:

- **SEO Impact**: Schema compliance, structured data coverage, rich snippet readiness
- **LLM Compatibility**: Entity extraction clarity, AI search compatibility, knowledge graph alignment
- **Performance**: Core Web Vitals impact, load time, memory usage, cache efficiency

## Features

- Analyzes JSON-LD, Microdata, and RDFa schema formats
- Generates comprehensive HTML and JSON reports
- Provides actionable recommendations with priority levels
- Evaluates business impact with traffic and revenue projections
- Supports custom configuration for business-specific metrics

## Installation

### Local Installation

```bash
npm install
```

### Global Installation

```bash
npm run install-global
```

After global installation, you can use the `schema-analyzer` command from anywhere.

## Usage

### Basic Analysis

```bash
npm run analyze -- --url https://example.com
```

### Using the Binary (if installed globally)

```bash
schema-analyzer --url https://example.com --format both
```

### Command Line Options

- `--url <url>`: Website URL to analyze (required)
- `--format <format>`: Output format - `json`, `html`, or `both` (default: `both`)
- `--output <directory>`: Output directory for reports (default: `./output`)
- `--config <file>`: Path to configuration file

### With Configuration File

Create a `config.json` file (see `docs/examples/config.example.json` for template):

```bash
npm run analyze -- --config ./config.json
```

## Configuration

The analyzer supports extensive configuration options:

```json
{
  "website": "https://example.com",
  "outputDir": "./output",
  "timeout": 10000,
  "monthlyTraffic": 1500,
  "includePerformance": true,
  "includeBusiness": true,
  "customWeights": {
    "seo": 0.4,
    "llm": 0.3,
    "performance": 0.3
  },
  "businessMetrics": {
    "averageOrderValue": 50,
    "conversionRate": 0.02,
    "customerLifetimeValue": 200
  }
}
```

See `docs/examples/config.example.json` for full configuration options.

## Output

Reports are generated in the `output/` directory:

- `{domain}-schema-analysis-{timestamp}.html` - Human-readable HTML report
- `{domain}-schema-analysis-{timestamp}.json` - Machine-readable JSON data

### Report Contents

- **Overall Score**: Composite score out of 100
- **Category Breakdown**: SEO, LLM, and Performance scores
- **Schema Detection**: Count of schemas found and parsing errors
- **Detailed Results**: Granular test results for each category
- **Recommendations**: Prioritized action items with impact assessment
- **Business Impact**: Traffic, CTR, and revenue projections

## Testing

```bash
npm test
```

## Project Structure

```
schema-impact-analyzer/
├── src/                    # Source code
│   └── schema-impact-analyzer.js
├── tests/                  # Test files
│   └── test-analyzer.js
├── docs/                   # Documentation
│   ├── ENHANCED_README.md
│   └── examples/
│       └── config.example.json
├── output/                 # Generated reports (gitignored)
├── node_modules/           # Dependencies (gitignored)
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js >= 14.0.0
- npm

## Dependencies

- `jsdom`: DOM parsing and manipulation

## Development

### Running Demo

```bash
npm run demo
```

This analyzes schema.org as a demonstration.

### Adding New Tests

Tests are located in `tests/test-analyzer.js`. The analyzer uses a modular scoring engine that evaluates:

- Schema compliance and validation
- Structured data coverage
- SEO signals (local, reviews, video)
- Entity recognition and clarity
- LLM compatibility metrics
- Performance indicators

## License

MIT

## Author

Integrity Studio

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please use the GitHub issue tracker.

## Changelog

### v1.0.0
- Initial release
- SEO, LLM, and Performance scoring
- HTML and JSON report generation
- Business impact projections
- Comprehensive schema validation
