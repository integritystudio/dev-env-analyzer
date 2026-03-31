#!/usr/bin/env node

/**
 * Universal Schema.org Impact Analyzer
 * 
 * A site-agnostic tool for analyzing Schema.org implementation and its impact
 * on SEO, LLM compatibility, and performance across any website.
 * 
 * Usage: node schema-impact-analyzer.js [options]
 * 
 * Features:
 * - Automated schema detection and validation
 * - Performance impact analysis
 * - SEO and LLM compatibility scoring
 * - Business impact projections
 * - Customizable report generation
 * 
 * @version 1.0.0
 * @author Claude Code
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { JSDOM } = require('jsdom');

class SchemaImpactAnalyzer {
    constructor(config = {}) {
        this.config = {
            website: config.website || 'https://example.com',
            timeout: config.timeout || 10000,
            userAgent: config.userAgent || 'Schema Impact Analyzer/1.0',
            outputDir: config.outputDir || './output',
            includePerformance: config.includePerformance !== false,
            includeBusiness: config.includeBusiness !== false,
            customWeights: config.customWeights || {},
            ...config
        };
        
        this.results = {
            timestamp: new Date().toISOString(),
            website: this.config.website,
            testSuite: 'Universal Schema.org Impact Analysis',
            summary: {},
            detailedResults: {
                seo: {},
                llm: {},
                performance: {},
                businessImpact: {}
            },
            recommendations: [],
            schemas: [],
            errors: []
        };
        
        this.scoring = new ScoringEngine(this.config.customWeights);
        this.defaultWeights = {
            seo: 0.4,
            llm: 0.3,
            performance: 0.3
        };
    }

    /**
     * Main analysis entry point
     */
    async analyze() {
        console.log(`🔍 Starting Schema.org impact analysis for: ${this.config.website}`);
        
        try {
            // Step 1: Fetch and parse website content
            const content = await this.fetchWebsiteContent();
            
            // Step 2: Extract and validate schemas
            const schemas = await this.extractSchemas(content);
            this.results.schemas = schemas;
            
            // Step 3: Run all analysis modules
            await this.runSEOAnalysis(schemas, content);
            await this.runLLMAnalysis(schemas, content);
            
            if (this.config.includePerformance) {
                await this.runPerformanceAnalysis(schemas, content);
            }
            
            if (this.config.includeBusiness) {
                await this.runBusinessImpactAnalysis(schemas);
            }
            
            // Step 4: Calculate overall scores
            this.calculateOverallScores();
            
            // Step 5: Generate recommendations
            this.generateRecommendations();
            
            console.log(`✅ Analysis complete. Overall score: ${this.results.summary.overallScore}/100`);
            return this.results;
            
        } catch (error) {
            console.error('❌ Analysis failed:', error.message);
            this.results.errors.push(error.message);
            throw error;
        }
    }

    /**
     * Fetch website content with error handling and redirect support
     */
    async fetchWebsiteContent(url = null, redirectCount = 0) {
        if (redirectCount > 5) {
            throw new Error('Too many redirects (max 5)');
        }
        
        const targetUrl = url || this.config.website;
        
        return new Promise((resolve, reject) => {
            const parsedUrl = new URL(targetUrl);
            const client = parsedUrl.protocol === 'https:' ? https : http;
            
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port,
                path: parsedUrl.pathname + parsedUrl.search,
                method: 'GET',
                headers: {
                    'User-Agent': this.config.userAgent,
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Accept-Encoding': 'gzip, deflate',
                    'Cache-Control': 'no-cache'
                },
                timeout: this.config.timeout
            };

            const req = client.request(options, (res) => {
                // Handle redirects
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    const redirectUrl = new URL(res.headers.location, targetUrl).href;
                    console.log(`Following redirect: ${targetUrl} → ${redirectUrl}`);
                    this.fetchWebsiteContent(redirectUrl, redirectCount + 1)
                        .then(resolve)
                        .catch(reject);
                    return;
                }
                
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        // Update the actual URL we analyzed after redirects
                        if (redirectCount > 0) {
                            this.results.website = targetUrl;
                            this.config.website = targetUrl;
                        }
                        resolve(data);
                    } else {
                        reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
                    }
                });
            });

            req.on('error', (error) => {
                reject(new Error(`Request failed: ${error.message}`));
            });

            req.on('timeout', () => {
                req.destroy();
                reject(new Error(`Request timeout after ${this.config.timeout}ms`));
            });

            req.end();
        });
    }

    /**
     * Extract all Schema.org structured data from content
     */
    async extractSchemas(htmlContent) {
        const dom = new JSDOM(htmlContent);
        const document = dom.window.document;
        const schemas = [];
        
        try {
            // Extract JSON-LD schemas
            const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
            jsonLdScripts.forEach((script, index) => {
                try {
                    const schemaData = JSON.parse(script.textContent);
                    schemas.push({
                        type: 'json-ld',
                        index: index,
                        data: schemaData,
                        size: script.textContent.length
                    });
                } catch (error) {
                    this.results.errors.push(`Invalid JSON-LD at index ${index}: ${error.message}`);
                }
            });
            
            // Extract Microdata schemas
            const microdataElements = document.querySelectorAll('[itemscope]');
            microdataElements.forEach((element, index) => {
                try {
                    const schema = this.extractMicrodata(element);
                    if (schema) {
                        schemas.push({
                            type: 'microdata',
                            index: index,
                            data: schema,
                            size: element.outerHTML.length
                        });
                    }
                } catch (error) {
                    this.results.errors.push(`Invalid Microdata at index ${index}: ${error.message}`);
                }
            });
            
            // Extract RDFa schemas
            const rdfaElements = document.querySelectorAll('[typeof]');
            rdfaElements.forEach((element, index) => {
                try {
                    const schema = this.extractRDFa(element);
                    if (schema) {
                        schemas.push({
                            type: 'rdfa',
                            index: index,
                            data: schema,
                            size: element.outerHTML.length
                        });
                    }
                } catch (error) {
                    this.results.errors.push(`Invalid RDFa at index ${index}: ${error.message}`);
                }
            });
            
        } catch (error) {
            this.results.errors.push(`Schema extraction failed: ${error.message}`);
        }
        
        return schemas;
    }

    /**
     * Extract Microdata structured data
     */
    extractMicrodata(element) {
        const schema = {};
        const itemType = element.getAttribute('itemtype');
        
        if (itemType) {
            schema['@type'] = itemType.split('/').pop();
            schema['@context'] = 'https://schema.org/';
        }
        
        const properties = element.querySelectorAll('[itemprop]');
        properties.forEach(prop => {
            const propName = prop.getAttribute('itemprop');
            const propValue = prop.getAttribute('content') || 
                            prop.getAttribute('datetime') || 
                            prop.textContent.trim();
            
            if (propName && propValue) {
                schema[propName] = propValue;
            }
        });
        
        return Object.keys(schema).length > 1 ? schema : null;
    }

    /**
     * Extract RDFa structured data
     */
    extractRDFa(element) {
        const schema = {};
        const itemType = element.getAttribute('typeof');
        
        if (itemType) {
            schema['@type'] = itemType;
            schema['@context'] = 'https://schema.org/';
        }
        
        const properties = element.querySelectorAll('[property]');
        properties.forEach(prop => {
            const propName = prop.getAttribute('property');
            const propValue = prop.getAttribute('content') || 
                            prop.getAttribute('datetime') || 
                            prop.textContent.trim();
            
            if (propName && propValue) {
                schema[propName] = propValue;
            }
        });
        
        return Object.keys(schema).length > 1 ? schema : null;
    }

    /**
     * Run comprehensive SEO analysis
     */
    async runSEOAnalysis(schemas, content) {
        const seoResults = this.results.detailedResults.seo;
        
        // Schema compliance check
        seoResults.schemaCompliance = this.scoring.evaluateSchemaCompliance(schemas);
        
        // Structured data coverage
        seoResults.structuredDataCoverage = this.scoring.evaluateStructuredDataCoverage(schemas, content);
        
        // Local SEO signals
        seoResults.localSEOSignals = this.scoring.evaluateLocalSEO(schemas);
        
        // Rich snippet readiness
        seoResults.richSnippetReadiness = this.scoring.evaluateRichSnippets(schemas);
        
        // Entity recognition
        seoResults.entityRecognition = this.scoring.evaluateEntityRecognition(schemas);
        
        // Review and rating signals
        seoResults.reviewRatingSignals = this.scoring.evaluateReviewSignals(schemas);
        
        // Video content SEO
        seoResults.videoContentSEO = this.scoring.evaluateVideoSEO(schemas);
        
        // Calculate SEO score
        const seoMetrics = Object.values(seoResults);
        const seoScore = seoMetrics.reduce((sum, metric) => sum + metric.score, 0) / seoMetrics.length;
        this.results.summary.seoScore = Math.round(seoScore);
    }

    /**
     * Run LLM compatibility analysis
     */
    async runLLMAnalysis(schemas, content) {
        const llmResults = this.results.detailedResults.llm;
        
        // Entity extraction clarity
        llmResults.entityExtractionClarity = this.scoring.evaluateEntityExtraction(schemas);
        
        // Relationship mapping
        llmResults.relationshipMapping = this.scoring.evaluateRelationshipMapping(schemas);
        
        // Contextual understanding
        llmResults.contextualUnderstanding = this.scoring.evaluateContextualData(schemas, content);
        
        // AI search compatibility
        llmResults.aiSearchCompatibility = this.scoring.evaluateAICompatibility(schemas);
        
        // Voice search optimization
        llmResults.voiceSearchOptimization = this.scoring.evaluateVoiceSearch(schemas, content);
        
        // Semantic richness
        llmResults.semanticRichness = this.scoring.evaluateSemanticRichness(schemas);
        
        // Knowledge graph alignment
        llmResults.knowledgeGraphAlignment = this.scoring.evaluateKnowledgeGraphAlignment(schemas);
        
        // Calculate LLM score
        const llmMetrics = Object.values(llmResults);
        const llmScore = llmMetrics.reduce((sum, metric) => sum + metric.score, 0) / llmMetrics.length;
        this.results.summary.llmScore = Math.round(llmScore);
    }

    /**
     * Run performance impact analysis
     */
    async runPerformanceAnalysis(schemas, content) {
        const perfResults = this.results.detailedResults.performance;
        
        // Core Web Vitals impact
        perfResults.coreWebVitalsImpact = this.scoring.evaluateCoreWebVitals(schemas, content);
        
        // Load time impact
        perfResults.loadTimeImpact = this.scoring.evaluateLoadTime(schemas);
        
        // Render blocking impact
        perfResults.renderBlockingImpact = this.scoring.evaluateRenderBlocking(content);
        
        // Memory usage
        perfResults.memoryUsage = this.scoring.evaluateMemoryUsage(schemas);
        
        // Cache efficiency
        perfResults.cacheEfficiency = this.scoring.evaluateCacheEfficiency(content);
        
        // User engagement metrics
        perfResults.userEngagementMetrics = this.scoring.evaluateEngagementMetrics(schemas, content);
        
        // Calculate performance score
        const perfMetrics = Object.values(perfResults);
        const perfScore = perfMetrics.reduce((sum, metric) => sum + metric.score, 0) / perfMetrics.length;
        this.results.summary.performanceScore = Math.round(perfScore);
    }

    /**
     * Run business impact analysis
     */
    async runBusinessImpactAnalysis(schemas) {
        const businessResults = this.results.detailedResults.businessImpact;
        
        // Estimate current traffic (you may want to integrate with analytics APIs)
        const estimatedTraffic = this.config.monthlyTraffic || 1500;
        
        // Organic traffic projection
        businessResults.organicTraffic = this.scoring.projectOrganicTraffic(schemas, estimatedTraffic);
        
        // Click-through rate improvement
        businessResults.clickThroughRate = this.scoring.projectCTRImprovement(schemas);
        
        // Voice search capture
        businessResults.voiceSearchCapture = this.scoring.projectVoiceSearchCapture(schemas);
        
        // Brand authority impact
        businessResults.brandAuthority = this.scoring.evaluateBrandAuthority(schemas);
    }

    /**
     * Calculate overall scores and summary
     */
    calculateOverallScores() {
        const weights = { ...this.defaultWeights, ...this.config.customWeights };
        
        const seoScore = this.results.summary.seoScore || 0;
        const llmScore = this.results.summary.llmScore || 0;
        const perfScore = this.results.summary.performanceScore || 0;
        
        const overallScore = Math.round(
            (seoScore * weights.seo) + 
            (llmScore * weights.llm) + 
            (perfScore * weights.performance)
        );
        
        this.results.summary.overallScore = overallScore;
        this.results.summary.totalTests = this.getTotalTestCount();
        this.results.summary.schemaCount = this.results.schemas.length;
        this.results.summary.errorCount = this.results.errors.length;
    }

    /**
     * Generate actionable recommendations
     */
    generateRecommendations() {
        const recommendations = [];
        const seo = this.results.detailedResults.seo;
        const llm = this.results.detailedResults.llm;
        const perf = this.results.detailedResults.performance;
        
        // SEO recommendations
        if (seo.schemaCompliance?.score < 90) {
            recommendations.push({
                category: 'SEO',
                priority: 'high',
                title: 'Improve Schema Compliance',
                description: 'Add missing required properties to existing schemas',
                impact: 'High visibility in search results'
            });
        }
        
        if (seo.structuredDataCoverage?.score < 80) {
            recommendations.push({
                category: 'SEO',
                priority: 'medium',
                title: 'Expand Structured Data Coverage',
                description: 'Add schemas for products, events, or FAQ content',
                impact: 'Better rich snippet eligibility'
            });
        }
        
        // LLM recommendations
        if (llm.entityExtractionClarity?.score < 70) {
            recommendations.push({
                category: 'LLM',
                priority: 'high',
                title: 'Improve Entity Clarity',
                description: 'Add @id properties and clearer entity definitions',
                impact: 'Better AI understanding and knowledge graph inclusion'
            });
        }
        
        if (llm.voiceSearchOptimization?.score < 80) {
            recommendations.push({
                category: 'LLM',
                priority: 'medium',
                title: 'Optimize for Voice Search',
                description: 'Add FAQ schema with natural language questions',
                impact: 'Capture voice search traffic'
            });
        }
        
        // Performance recommendations
        if (perf?.cacheEfficiency?.score < 85) {
            recommendations.push({
                category: 'Performance',
                priority: 'medium',
                title: 'Implement Schema Caching',
                description: 'Cache schemas in localStorage with proper expiry',
                impact: 'Faster page loads and better user experience'
            });
        }
        
        this.results.recommendations = recommendations;
    }

    /**
     * Get total test count across all categories
     */
    getTotalTestCount() {
        let count = 0;
        const results = this.results.detailedResults;
        
        Object.values(results).forEach(category => {
            if (typeof category === 'object' && category !== null) {
                count += Object.keys(category).length;
            }
        });
        
        return count;
    }

    /**
     * Save results to file
     */
    async saveResults(format = 'json') {
        if (!fs.existsSync(this.config.outputDir)) {
            fs.mkdirSync(this.config.outputDir, { recursive: true });
        }
        
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const hostname = new URL(this.config.website).hostname.replace(/[^a-zA-Z0-9]/g, '-');
        const filename = `${hostname}-schema-analysis-${timestamp}`;
        
        if (format === 'json') {
            const jsonPath = path.join(this.config.outputDir, `${filename}.json`);
            fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
            console.log(`📄 Results saved to: ${jsonPath}`);
            return jsonPath;
        }
        
        if (format === 'html') {
            const htmlPath = path.join(this.config.outputDir, `${filename}.html`);
            const htmlContent = this.generateHTMLReport();
            fs.writeFileSync(htmlPath, htmlContent);
            console.log(`📄 HTML report saved to: ${htmlPath}`);
            return htmlPath;
        }
    }

    /**
     * Generate comprehensive HTML report
     */
    generateHTMLReport() {
        const results = this.results;
        const summary = results.summary;
        
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Schema.org Impact Analysis - ${new URL(this.config.website).hostname}</title>
    <style>
        /* Include the same styles from the comparison report */
        body { font-family: 'Segoe UI', sans-serif; line-height: 1.6; color: #333; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%); color: white; padding: 40px; text-align: center; }
        .content { padding: 40px; }
        .score-card { background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0; text-align: center; }
        .score-large { font-size: 2.5rem; font-weight: bold; color: #2c3e50; }
        .recommendations { background: #fff3cd; padding: 20px; border-radius: 10px; margin: 20px 0; }
        .error-section { background: #f8d7da; padding: 20px; border-radius: 10px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Schema.org Impact Analysis</h1>
            <p>${this.config.website}</p>
            <p>Generated: ${new Date(results.timestamp).toLocaleString()}</p>
        </div>
        
        <div class="content">
            <div class="score-card">
                <div class="score-large">${summary.overallScore || 0}/100</div>
                <h3>Overall Score</h3>
                <p>Based on ${summary.totalTests || 0} tests across SEO, LLM, and Performance categories</p>
            </div>
            
            <div class="score-card">
                <h3>Category Breakdown</h3>
                <p>SEO Score: <strong>${summary.seoScore || 0}/100</strong></p>
                <p>LLM Score: <strong>${summary.llmScore || 0}/100</strong></p>
                <p>Performance Score: <strong>${summary.performanceScore || 0}/100</strong></p>
            </div>
            
            <div class="score-card">
                <h3>Schema Detection</h3>
                <p><strong>${summary.schemaCount || 0}</strong> schemas found</p>
                <p><strong>${summary.errorCount || 0}</strong> parsing errors</p>
            </div>
            
            ${results.recommendations.length > 0 ? `
            <div class="recommendations">
                <h3>🎯 Recommendations</h3>
                ${results.recommendations.map(rec => `
                <div style="margin: 15px 0; padding: 15px; background: white; border-radius: 5px;">
                    <h4>${rec.title} (${rec.priority} priority)</h4>
                    <p><strong>Category:</strong> ${rec.category}</p>
                    <p><strong>Description:</strong> ${rec.description}</p>
                    <p><strong>Impact:</strong> ${rec.impact}</p>
                </div>
                `).join('')}
            </div>
            ` : ''}
            
            ${results.errors.length > 0 ? `
            <div class="error-section">
                <h3>⚠️ Errors Encountered</h3>
                <ul>
                    ${results.errors.map(error => `<li>${error}</li>`).join('')}
                </ul>
            </div>
            ` : ''}
        </div>
    </div>
</body>
</html>`;
    }
}

/**
 * Scoring Engine for all evaluation metrics
 */
class ScoringEngine {
    constructor(customWeights = {}) {
        this.weights = customWeights;
    }

    evaluateSchemaCompliance(schemas) {
        const totalSchemas = schemas.length;
        if (totalSchemas === 0) {
            return { score: 0, maxScore: 100, details: 'No schemas found' };
        }

        let validSchemas = 0;
        const schemaTypes = new Set();

        schemas.forEach(schema => {
            try {
                const data = schema.data;
                if (data['@type'] && data['@context']) {
                    validSchemas++;
                    schemaTypes.add(data['@type']);
                }
            } catch (error) {
                // Invalid schema
            }
        });

        const complianceScore = Math.round((validSchemas / totalSchemas) * 100);
        const typesList = Array.from(schemaTypes).join(', ');
        
        return {
            score: complianceScore,
            maxScore: 100,
            details: `Found ${schemaTypes.size} schema types: ${typesList}`
        };
    }

    evaluateStructuredDataCoverage(schemas, content) {
        let totalProperties = 0;
        const uniqueProperties = new Set();

        schemas.forEach(schema => {
            const data = schema.data;
            const props = Object.keys(data).filter(key => !key.startsWith('@'));
            totalProperties += props.length;
            props.forEach(prop => uniqueProperties.add(prop));
        });

        const coverage = Math.min(100, Math.round((totalProperties / 10) * 100));
        
        return {
            score: coverage,
            maxScore: 100,
            details: `${totalProperties} total properties, ${uniqueProperties.size} unique properties`
        };
    }

    evaluateLocalSEO(schemas) {
        let localSignals = 0;
        const signals = ['address', 'location', 'geo', 'telephone', 'openingHours'];
        
        schemas.forEach(schema => {
            const data = schema.data;
            if (data['@type'] === 'LocalBusiness' || data['@type'] === 'Organization') {
                signals.forEach(signal => {
                    if (data[signal] || JSON.stringify(data).toLowerCase().includes(signal)) {
                        localSignals++;
                    }
                });
            }
        });

        const score = Math.min(100, Math.round((localSignals / signals.length) * 100));
        
        return {
            score: score,
            maxScore: 100,
            details: `${localSignals}/${signals.length} local signals detected`
        };
    }

    evaluateRichSnippets(schemas) {
        const richSnippetTypes = ['Review', 'Rating', 'Event', 'Product', 'Recipe', 'Video'];
        let supportedTypes = 0;

        richSnippetTypes.forEach(type => {
            const hasType = schemas.some(schema => 
                schema.data['@type'] === type || 
                JSON.stringify(schema.data).includes(type)
            );
            if (hasType) supportedTypes++;
        });

        const score = Math.round((supportedTypes / richSnippetTypes.length) * 100);
        
        return {
            score: score,
            maxScore: 100,
            details: `${supportedTypes}/${richSnippetTypes.length} rich snippet types supported`
        };
    }

    evaluateEntityRecognition(schemas) {
        let entityClarity = 0;
        const clarityFactors = ['@id', 'name', 'description', 'url', 'sameAs'];

        schemas.forEach(schema => {
            const data = schema.data;
            clarityFactors.forEach(factor => {
                if (data[factor]) entityClarity++;
            });
        });

        const maxPossible = schemas.length * clarityFactors.length;
        const score = maxPossible > 0 ? Math.round((entityClarity / maxPossible) * 100) : 0;

        return {
            score: score,
            maxScore: 100,
            details: `${entityClarity}/${maxPossible} entity clarity factors present`
        };
    }

    evaluateReviewSignals(schemas) {
        const hasReviews = schemas.some(schema => 
            schema.data.review || 
            schema.data.aggregateRating || 
            schema.data['@type'] === 'Review'
        );

        return {
            score: hasReviews ? 100 : 50,
            maxScore: 100,
            details: hasReviews ? 'Review/rating schemas found' : 'No review schemas detected'
        };
    }

    evaluateVideoSEO(schemas) {
        const hasVideoSchemas = schemas.some(schema => 
            schema.data['@type'] === 'VideoObject' ||
            schema.data.video
        );

        return {
            score: hasVideoSchemas ? 100 : 70,
            maxScore: 100,
            details: hasVideoSchemas ? 'Video schemas present' : 'No video schemas found'
        };
    }

    evaluateEntityExtraction(schemas) {
        let extractionScore = 0;
        const extractionFactors = ['@id', 'identifier', 'sameAs', 'alternateName'];

        schemas.forEach(schema => {
            const data = schema.data;
            extractionFactors.forEach(factor => {
                if (data[factor]) extractionScore += 25;
            });
        });

        const score = Math.min(100, extractionScore);

        return {
            score: score,
            maxScore: 100,
            details: `Entity extraction clarity: ${score}/100`
        };
    }

    evaluateRelationshipMapping(schemas) {
        let relationships = 0;
        const relationshipProps = ['partOf', 'memberOf', 'isPartOf', 'hasPart', 'offers'];

        schemas.forEach(schema => {
            const data = schema.data;
            relationshipProps.forEach(prop => {
                if (data[prop]) relationships++;
            });
        });

        const score = Math.min(100, relationships * 20);

        return {
            score: score,
            maxScore: 100,
            details: `${relationships} relationship properties found`
        };
    }

    evaluateContextualData(schemas, content) {
        const contextKeywords = ['about', 'description', 'summary', 'content', 'text'];
        let contextRichness = 0;

        schemas.forEach(schema => {
            const data = schema.data;
            contextKeywords.forEach(keyword => {
                if (data[keyword] && data[keyword].length > 50) {
                    contextRichness += 20;
                }
            });
        });

        const score = Math.min(100, contextRichness);

        return {
            score: score,
            maxScore: 100,
            details: `Contextual richness score: ${score}/100`
        };
    }

    evaluateAICompatibility(schemas) {
        const aiFeatures = ['@id', 'description', '@context', 'name'];
        let compatibilityScore = 0;

        schemas.forEach(schema => {
            const data = schema.data;
            aiFeatures.forEach(feature => {
                if (data[feature]) compatibilityScore += 25;
            });
        });

        const score = Math.min(100, compatibilityScore / schemas.length);

        return {
            score: Math.round(score),
            maxScore: 100,
            details: `AI compatibility: ${Math.round(score)}/100`
        };
    }

    evaluateVoiceSearch(schemas, content) {
        const hasQA = schemas.some(schema => 
            schema.data['@type'] === 'FAQPage' ||
            schema.data.mainEntity ||
            schema.data.question
        );

        const score = hasQA ? 100 : 60;

        return {
            score: score,
            maxScore: 100,
            details: hasQA ? 'FAQ/QA schemas found for voice search' : 'No voice search optimization detected'
        };
    }

    evaluateSemanticRichness(schemas) {
        const advancedProps = ['offers', 'review', 'aggregateRating', 'event', 'product', 
                              'service', 'contactPoint', 'address', 'geo', 'openingHours'];
        let richness = 0;

        schemas.forEach(schema => {
            const data = schema.data;
            advancedProps.forEach(prop => {
                if (data[prop]) richness++;
            });
        });

        const score = Math.round((richness / advancedProps.length) * 100);

        return {
            score: score,
            maxScore: 100,
            details: `${richness}/${advancedProps.length} advanced properties found`
        };
    }

    evaluateKnowledgeGraphAlignment(schemas) {
        const kgFactors = ['sameAs', 'url', 'identifier', '@id', 'mainEntityOfPage'];
        let alignment = 0;

        schemas.forEach(schema => {
            const data = schema.data;
            kgFactors.forEach(factor => {
                if (data[factor]) alignment += 20;
            });
        });

        const score = Math.min(100, alignment);

        return {
            score: score,
            maxScore: 100,
            details: `Knowledge graph alignment: ${score}/100`
        };
    }

    evaluateCoreWebVitals(schemas, content) {
        const totalSize = schemas.reduce((sum, schema) => sum + schema.size, 0);
        const hasAsyncLoading = content.includes('async') || content.includes('defer');
        
        let score = 100;
        if (totalSize > 50000) score -= 20; // Large schemas
        if (!hasAsyncLoading) score -= 10; // No async loading
        
        return {
            score: Math.max(60, score),
            maxScore: 100,
            details: `Schema size: ${Math.round(totalSize/1024)}KB, Async loading: ${hasAsyncLoading}`
        };
    }

    evaluateLoadTime(schemas) {
        const totalSize = schemas.reduce((sum, schema) => sum + schema.size, 0);
        const sizeScore = Math.max(70, 100 - Math.round(totalSize / 1000));
        
        return {
            score: sizeScore,
            maxScore: 100,
            details: `Schema size impact: ${Math.round(totalSize/1024)}KB`
        };
    }

    evaluateRenderBlocking(content) {
        const hasInlineSchemas = content.includes('<script type="application/ld+json">');
        const hasAsyncLoading = content.includes('async') || content.includes('defer');
        
        const score = hasInlineSchemas && hasAsyncLoading ? 100 : 85;
        
        return {
            score: score,
            maxScore: 100,
            details: `Render blocking: ${hasAsyncLoading ? 'optimized' : 'needs improvement'}`
        };
    }

    evaluateMemoryUsage(schemas) {
        const schemaCount = schemas.length;
        const totalSize = schemas.reduce((sum, schema) => sum + schema.size, 0);
        
        let score = 100;
        if (schemaCount > 50) score -= 10;
        if (totalSize > 100000) score -= 10;
        
        return {
            score: Math.max(70, score),
            maxScore: 100,
            details: `${schemaCount} schemas, ${Math.round(totalSize/1024)}KB total`
        };
    }

    evaluateCacheEfficiency(content) {
        const hasLocalStorage = content.includes('localStorage');
        const hasCaching = content.includes('cache') || hasLocalStorage;
        
        const score = hasCaching ? 100 : 70;
        
        return {
            score: score,
            maxScore: 100,
            details: hasCaching ? 'Caching detected' : 'No caching implementation found'
        };
    }

    evaluateEngagementMetrics(schemas, content) {
        const hasAnalytics = content.includes('gtag') || content.includes('analytics');
        const hasEventTracking = content.includes('event') || content.includes('click');
        
        let score = 80;
        if (hasAnalytics) score += 10;
        if (hasEventTracking) score += 10;
        
        return {
            score: score,
            maxScore: 100,
            details: `Analytics: ${hasAnalytics}, Event tracking: ${hasEventTracking}`
        };
    }

    projectOrganicTraffic(schemas, currentTraffic) {
        const schemaScore = this.evaluateSchemaCompliance(schemas).score;
        const increasePercent = Math.round(schemaScore / 100 * 30); // Up to 30% increase
        const additionalTraffic = Math.round(currentTraffic * increasePercent / 100);
        
        return {
            currentMonthlyTraffic: currentTraffic,
            projectedIncrease: `${increasePercent}%`,
            additionalMonthlyVisitors: additionalTraffic,
            annualizedValue: `$${additionalTraffic * 12 * 60}`, // Assuming $60 per visitor
            confidence: Math.min(95, schemaScore)
        };
    }

    projectCTRImprovement(schemas) {
        const richSnippetScore = this.evaluateRichSnippets(schemas).score;
        const improvement = Math.round(richSnippetScore / 100 * 35); // Up to 35% CTR improvement
        
        return {
            currentCTR: '3%',
            projectedCTR: '4%',
            improvement: `${improvement}%`,
            additionalClicks: Math.round(improvement * 3),
            confidence: Math.min(100, richSnippetScore)
        };
    }

    projectVoiceSearchCapture(schemas) {
        const voiceScore = this.evaluateVoiceSearch(schemas).score;
        const captureRate = Math.round(voiceScore / 100 * 25); // Up to 25% capture rate
        
        return {
            monthlyVoiceSearches: 200,
            estimatedCaptureRate: `${captureRate}%`,
            additionalVoiceTraffic: Math.round(200 * captureRate / 100),
            yearlyValue: `$${Math.round(200 * captureRate / 100 * 12 * 45)}`,
            confidence: Math.min(98, voiceScore)
        };
    }

    evaluateBrandAuthority(schemas) {
        const entityScore = this.evaluateEntityRecognition(schemas).score;
        const kgScore = this.evaluateKnowledgeGraphAlignment(schemas).score;
        
        const trustScore = Math.round((entityScore + kgScore) / 200 * 10);
        const brandLift = Math.round((entityScore + kgScore) / 200 * 40);
        
        return {
            knowledgeGraphLikelihood: entityScore > 80 ? 'High' : 'Medium',
            trustSignalScore: `${trustScore}/10`,
            competitiveAdvantage: trustScore > 8 ? 'Significant' : 'Moderate',
            brandRecognitionLift: `${brandLift}%`,
            marketPositioning: trustScore > 8 ? 'Industry Leader' : 'Competitive',
            confidence: Math.round((entityScore + kgScore) / 2)
        };
    }
}

// CLI Interface
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0 || args.includes('--help')) {
        console.log(`
🔍 Universal Schema.org Impact Analyzer

Usage: node schema-impact-analyzer.js [options]

Options:
  --url <url>           Website URL to analyze (required)
  --output <dir>        Output directory for reports (default: ./output)
  --format <format>     Output format: json, html, both (default: both)
  --traffic <number>    Estimated monthly traffic for business projections
  --timeout <ms>        Request timeout in milliseconds (default: 10000)
  --no-performance      Skip performance analysis
  --no-business         Skip business impact analysis
  --config <file>       Load configuration from JSON file

Examples:
  node schema-impact-analyzer.js --url https://example.com
  node schema-impact-analyzer.js --url https://example.com --format html --output ~/reports
  node schema-impact-analyzer.js --config config.json

For more information, visit: https://github.com/your-repo/schema-impact-analyzer
        `);
        return;
    }

    try {
        // Parse command line arguments
        const config = {};
        
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            const nextArg = args[i + 1];
            
            switch (arg) {
                case '--url':
                    config.website = nextArg;
                    i++;
                    break;
                case '--output':
                    config.outputDir = nextArg;
                    i++;
                    break;
                case '--format':
                    config.format = nextArg;
                    i++;
                    break;
                case '--traffic':
                    config.monthlyTraffic = parseInt(nextArg);
                    i++;
                    break;
                case '--timeout':
                    config.timeout = parseInt(nextArg);
                    i++;
                    break;
                case '--no-performance':
                    config.includePerformance = false;
                    break;
                case '--no-business':
                    config.includeBusiness = false;
                    break;
                case '--config':
                    const configData = JSON.parse(fs.readFileSync(nextArg, 'utf8'));
                    Object.assign(config, configData);
                    i++;
                    break;
            }
        }

        if (!config.website) {
            console.error('❌ Error: --url parameter is required');
            process.exit(1);
        }

        // Initialize and run analyzer
        const analyzer = new SchemaImpactAnalyzer(config);
        const results = await analyzer.analyze();
        
        // Save results
        const format = config.format || 'both';
        if (format === 'json' || format === 'both') {
            await analyzer.saveResults('json');
        }
        if (format === 'html' || format === 'both') {
            await analyzer.saveResults('html');
        }
        
        console.log(`\n🎉 Analysis complete! Overall score: ${results.summary.overallScore}/100`);
        
        if (results.recommendations.length > 0) {
            console.log(`\n💡 ${results.recommendations.length} recommendations generated`);
        }
        
        if (results.errors.length > 0) {
            console.log(`\n⚠️  ${results.errors.length} errors encountered during analysis`);
        }

    } catch (error) {
        console.error('❌ Analysis failed:', error.message);
        process.exit(1);
    }
}

// Export for use as module
module.exports = { SchemaImpactAnalyzer, ScoringEngine };

// Run CLI if called directly
if (require.main === module) {
    main();
}