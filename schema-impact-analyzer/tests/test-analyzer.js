#!/usr/bin/env node

/**
 * Test Suite for Schema Impact Analyzer
 * 
 * Basic test runner to validate core functionality
 */

const { SchemaImpactAnalyzer, ScoringEngine } = require('../schema-impact-analyzer.js');

class TestRunner {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
    }

    test(name, fn) {
        this.tests.push({ name, fn });
    }

    async run() {
        console.log('🧪 Running Schema Impact Analyzer Tests\n');

        for (const test of this.tests) {
            try {
                await test.fn();
                console.log(`✅ ${test.name}`);
                this.passed++;
            } catch (error) {
                console.log(`❌ ${test.name}`);
                console.log(`   Error: ${error.message}`);
                this.failed++;
            }
        }

        console.log(`\n📊 Test Results: ${this.passed} passed, ${this.failed} failed`);
        
        if (this.failed > 0) {
            process.exit(1);
        }
    }

    assert(condition, message) {
        if (!condition) {
            throw new Error(message || 'Assertion failed');
        }
    }

    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(message || `Expected ${expected}, got ${actual}`);
        }
    }
}

// Test data
const mockSchemas = [
    {
        type: 'json-ld',
        data: {
            '@context': 'https://schema.org/',
            '@type': 'LocalBusiness',
            '@id': 'https://example.com/#business',
            'name': 'Test Business',
            'address': {
                '@type': 'PostalAddress',
                'streetAddress': '123 Main St',
                'addressLocality': 'Anytown',
                'addressRegion': 'ST',
                'postalCode': '12345'
            },
            'telephone': '555-123-4567',
            'aggregateRating': {
                '@type': 'AggregateRating',
                'ratingValue': '4.5',
                'reviewCount': '50'
            }
        },
        size: 500
    },
    {
        type: 'json-ld',
        data: {
            '@context': 'https://schema.org/',
            '@type': 'FAQPage',
            'mainEntity': [
                {
                    '@type': 'Question',
                    'name': 'What are your hours?',
                    'acceptedAnswer': {
                        '@type': 'Answer',
                        'text': 'We are open Monday-Friday 9am-5pm'
                    }
                }
            ]
        },
        size: 300
    }
];

const mockContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Test Page</title>
    <script type="application/ld+json">
    {
        "@context": "https://schema.org/",
        "@type": "LocalBusiness",
        "name": "Test Business"
    }
    </script>
</head>
<body>
    <h1>Test Business</h1>
    <div itemscope itemtype="https://schema.org/LocalBusiness">
        <span itemprop="name">Test Business</span>
        <span itemprop="telephone">555-123-4567</span>
    </div>
</body>
</html>
`;

// Initialize test runner
const runner = new TestRunner();

// Test ScoringEngine
runner.test('ScoringEngine - Schema Compliance', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateSchemaCompliance(mockSchemas);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(result.maxScore === 100, 'Max score should be 100');
    runner.assert(typeof result.details === 'string', 'Details should be a string');
});

runner.test('ScoringEngine - Structured Data Coverage', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateStructuredDataCoverage(mockSchemas, mockContent);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(result.maxScore === 100, 'Max score should be 100');
});

runner.test('ScoringEngine - Local SEO Evaluation', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateLocalSEO(mockSchemas);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(typeof result.details === 'string', 'Should have details');
});

runner.test('ScoringEngine - Rich Snippet Evaluation', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateRichSnippets(mockSchemas);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(result.maxScore === 100, 'Max score should be 100');
});

runner.test('ScoringEngine - Entity Recognition', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateEntityRecognition(mockSchemas);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(typeof result.details === 'string', 'Should have details');
});

runner.test('ScoringEngine - Voice Search Optimization', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateVoiceSearch(mockSchemas, mockContent);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(typeof result.details === 'string', 'Should have details');
});

runner.test('ScoringEngine - Performance Evaluation', () => {
    const scoring = new ScoringEngine();
    const result = scoring.evaluateLoadTime(mockSchemas);
    
    runner.assert(result.score >= 0 && result.score <= 100, 'Score should be between 0-100');
    runner.assert(result.maxScore === 100, 'Max score should be 100');
});

runner.test('ScoringEngine - Business Impact Projection', () => {
    const scoring = new ScoringEngine();
    const result = scoring.projectOrganicTraffic(mockSchemas, 1000);
    
    runner.assert(result.currentMonthlyTraffic === 1000, 'Should use provided traffic');
    runner.assert(typeof result.projectedIncrease === 'string', 'Should have projected increase');
    runner.assert(typeof result.additionalMonthlyVisitors === 'number', 'Should calculate additional visitors');
});

runner.test('SchemaImpactAnalyzer - Initialization', () => {
    const analyzer = new SchemaImpactAnalyzer({
        website: 'https://example.com',
        outputDir: './test-reports'
    });
    
    runner.assertEqual(analyzer.config.website, 'https://example.com', 'Should set website');
    runner.assertEqual(analyzer.config.outputDir, './test-reports', 'Should set output directory');
    runner.assert(analyzer.results, 'Should initialize results object');
    runner.assert(analyzer.scoring, 'Should initialize scoring engine');
});

runner.test('SchemaImpactAnalyzer - Schema Extraction Simulation', async () => {
    const analyzer = new SchemaImpactAnalyzer({
        website: 'https://example.com'
    });
    
    // Test schema extraction logic with mock HTML
    const schemas = await analyzer.extractSchemas(mockContent);
    
    runner.assert(Array.isArray(schemas), 'Should return array of schemas');
    runner.assert(schemas.length > 0, 'Should find at least one schema');
    
    // Check JSON-LD detection
    const jsonLdSchema = schemas.find(s => s.type === 'json-ld');
    runner.assert(jsonLdSchema, 'Should detect JSON-LD schema');
    runner.assert(jsonLdSchema.data['@type'] === 'LocalBusiness', 'Should extract schema type');
    
    // Check Microdata detection  
    const microdataSchema = schemas.find(s => s.type === 'microdata');
    runner.assert(microdataSchema, 'Should detect Microdata schema');
});

runner.test('SchemaImpactAnalyzer - Microdata Extraction', () => {
    const analyzer = new SchemaImpactAnalyzer();
    
    // Create a mock DOM element for testing
    const mockElement = {
        getAttribute: (attr) => {
            const attrs = {
                'itemtype': 'https://schema.org/LocalBusiness',
                'itemprop': 'name'
            };
            return attrs[attr];
        },
        querySelectorAll: () => [{
            getAttribute: (attr) => attr === 'itemprop' ? 'name' : 'Test Business',
            textContent: 'Test Business'
        }]
    };
    
    const schema = analyzer.extractMicrodata(mockElement);
    runner.assert(schema, 'Should extract microdata schema');
    runner.assert(schema['@type'] === 'LocalBusiness', 'Should extract correct type');
});

runner.test('SchemaImpactAnalyzer - Score Calculation', () => {
    const analyzer = new SchemaImpactAnalyzer();
    
    // Set mock scores
    analyzer.results.summary.seoScore = 85;
    analyzer.results.summary.llmScore = 90;  
    analyzer.results.summary.performanceScore = 95;
    
    analyzer.calculateOverallScores();
    
    const overall = analyzer.results.summary.overallScore;
    runner.assert(overall >= 0 && overall <= 100, 'Overall score should be 0-100');
    runner.assert(overall > 80, 'Should calculate reasonable overall score');
});

runner.test('SchemaImpactAnalyzer - Recommendation Generation', () => {
    const analyzer = new SchemaImpactAnalyzer();
    
    // Set up mock results that should trigger recommendations
    analyzer.results.detailedResults = {
        seo: {
            schemaCompliance: { score: 75 }, // Below 90, should trigger recommendation
            structuredDataCoverage: { score: 70 } // Below 80, should trigger recommendation
        },
        llm: {
            entityExtractionClarity: { score: 65 }, // Below 70, should trigger recommendation
            voiceSearchOptimization: { score: 75 } // Below 80, should trigger recommendation  
        },
        performance: {
            cacheEfficiency: { score: 80 } // Below 85, should trigger recommendation
        }
    };
    
    analyzer.generateRecommendations();
    
    const recommendations = analyzer.results.recommendations;
    runner.assert(Array.isArray(recommendations), 'Should generate recommendations array');
    runner.assert(recommendations.length > 0, 'Should generate recommendations for low scores');
    
    // Check recommendation structure
    const rec = recommendations[0];
    runner.assert(rec.category, 'Recommendation should have category');
    runner.assert(rec.priority, 'Recommendation should have priority');
    runner.assert(rec.title, 'Recommendation should have title');
    runner.assert(rec.description, 'Recommendation should have description');
    runner.assert(rec.impact, 'Recommendation should have impact description');
});

runner.test('SchemaImpactAnalyzer - HTML Report Generation', () => {
    const analyzer = new SchemaImpactAnalyzer({
        website: 'https://example.com'
    });
    
    // Set up mock results
    analyzer.results.summary = {
        overallScore: 87,
        seoScore: 90,
        llmScore: 85,
        performanceScore: 88,
        totalTests: 20,
        schemaCount: 5,
        errorCount: 1
    };
    
    analyzer.results.recommendations = [{
        category: 'SEO',
        priority: 'high',
        title: 'Test Recommendation',
        description: 'Test description',
        impact: 'Test impact'
    }];
    
    analyzer.results.errors = ['Test error'];
    
    const html = analyzer.generateHTMLReport();
    
    runner.assert(typeof html === 'string', 'Should return HTML string');
    runner.assert(html.includes('<!DOCTYPE html>'), 'Should be valid HTML');
    runner.assert(html.includes('87/100'), 'Should include overall score');
    runner.assert(html.includes('example.com'), 'Should include website URL');
    runner.assert(html.includes('Test Recommendation'), 'Should include recommendations');
    runner.assert(html.includes('Test error'), 'Should include errors');
});

// Run all tests
runner.run().catch(error => {
    console.error('Test runner failed:', error);
    process.exit(1);
});