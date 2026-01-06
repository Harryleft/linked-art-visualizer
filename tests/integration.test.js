/**
 * Automated Integration Tests for Linked Art Visualizer
 * Tests the refactored code with @thegetty/linkedart.js integration
 */

import assert from 'assert';

// Import modules - using dynamic import for ES6 modules
async function runTests() {
    console.log('🧪 Starting Integration Tests...\n');

    // Import modules dynamically
    const { LinkedArtAdapter } = await import('../js/linked-art-adapter.js');
    const { JsonLdAnalyzer } = await import('../js/jsonld-analyzer.js');
    const { parseEntity, getParsedEntityStats } = await import('../js/complete-parser.js');

    let passed = 0;
    let failed = 0;
    const results = [];

    // Helper function
    function test(name, fn) {
        return async () => {
            try {
                await fn();
                console.log(`✅ PASS: ${name}`);
                passed++;
                return true;
            } catch (error) {
                console.error(`❌ FAIL: ${name}`);
                console.error(`   ${error.message}`);
                failed++;
                results.push({ name, error: error.message, success: false });
                return false;
            }
        };
    }

    // Mock fetch function for testing
    async function mockFetch(url) {
        const response = await fetch(url);
        return response;
    }

    // ========================================================================
    // Test Data
    // ========================================================================
    const testUrls = [
        'https://linked-art.library.yale.edu/node/94421bee-dbb5-4401-b33d-7bbfe87e4f90',
        'https://api.okeeffemuseum.org/object/1'
    ];

    let testData = [];
    console.log('📡 Fetching test data from APIs...');
    for (const url of testUrls) {
        try {
            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                testData.push({ url, data });
                console.log(`  ✓ Fetched: ${url}`);
            } else {
                console.warn(`  ⚠ Failed to fetch: ${url} (${response.status})`);
            }
        } catch (error) {
            console.warn(`  ⚠ Error fetching ${url}:`, error.message);
        }
    }
    console.log(`\n📊 Loaded ${testData.length} test data sets\n`);

    // ========================================================================
    // Suite 1: LinkedArtAdapter Tests
    // ========================================================================
    console.log('📦 Suite 1: LinkedArtAdapter Tests');
    console.log('='.repeat(50));

    const adapter = new LinkedArtAdapter();

    await test('LinkedArtAdapter: normalizeFieldToArray with undefined', async () => {
        const result = adapter.normalizeFieldToArray({}, 'nonexistent');
        assert.deepStrictEqual(result, [], 'Should return empty array for undefined field');
    })();

    await test('LinkedArtAdapter: normalizeFieldToArray with literal', async () => {
        const result = adapter.normalizeFieldToArray({ id: 'test123' }, 'id');
        assert.deepStrictEqual(result, ['test123'], 'Should wrap literal in array');
    })();

    await test('LinkedArtAdapter: normalizeFieldToArray with array', async () => {
        const arr = ['a', 'b', 'c'];
        const result = adapter.normalizeFieldToArray({ items: arr }, 'items');
        assert.deepStrictEqual(result, arr, 'Should return same array');
    })();

    await test('LinkedArtAdapter: getValueOrContent with content', async () => {
        const result = adapter.getValueOrContent({ content: 'test content' });
        assert.strictEqual(result, 'test content', 'Should extract content');
    })();

    await test('LinkedArtAdapter: getValueOrContent with value', async () => {
        const result = adapter.getValueOrContent({ value: 42 });
        assert.strictEqual(result, 42, 'Should extract value');
    })();

    await test('LinkedArtAdapter: identifyVocabulary - AAT', async () => {
        const result = adapter.identifyVocabulary('http://vocab.getty.edu/aat/300404670');
        assert.strictEqual(result, 'aat', 'Should identify AAT vocabulary');
    })();

    await test('LinkedArtAdapter: identifyVocabulary - TGN', async () => {
        const result = adapter.identifyVocabulary('http://vocab.getty.edu/tgn/7011789');
        assert.strictEqual(result, 'tgn', 'Should identify TGN vocabulary');
    })();

    await test('LinkedArtAdapter: identifyVocabulary - ULAN', async () => {
        const result = adapter.identifyVocabulary('http://vocab.getty.edu/ulan/500011098');
        assert.strictEqual(result, 'ulan', 'Should identify ULAN vocabulary');
    })();

    await test('LinkedArtAdapter: identifyVocabulary - Wikidata', async () => {
        const result = adapter.identifyVocabulary('http://www.wikidata.org/entity/Q123');
        assert.strictEqual(result, 'wikidata', 'Should identify Wikidata');
    })();

    await test('LinkedArtAdapter: getVocabularyName', async () => {
        const result = adapter.getVocabularyName('aat');
        assert.strictEqual(result, 'Getty AAT (Art & Architecture Thesaurus)', 'Should return AAT full name');
    })();

    await test('LinkedArtAdapter: extractEntityTypes from real data', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const types = adapter.extractEntityTypes(data);
        assert.ok(Array.isArray(types), 'Should return array');
        assert.ok(types.length > 0, 'Should have at least one type');
        console.log(`    Types found: ${types.join(', ')}`);
    })();

    await test('LinkedArtAdapter: getLabel from real data', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const label = adapter.getLabel(data);
        assert.ok(typeof label === 'string' || label === null, 'Should return string or null');
        if (label) {
            console.log(`    Label: "${label}"`);
        }
    })();

    await test('LinkedArtAdapter: getId from real data', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const id = adapter.getId(data);
        assert.ok(typeof id === 'string' || id === null, 'Should return string or null');
        if (id) {
            console.log(`    ID: ${id}`);
        }
    })();

    console.log('');

    // ========================================================================
    // Suite 2: JsonLdAnalyzer Tests
    // ========================================================================
    console.log('📦 Suite 2: JsonLdAnalyzer Tests');
    console.log('='.repeat(50));

    const analyzer = new JsonLdAnalyzer();

    await test('JsonLdAnalyzer: should be initialized with adapter', async () => {
        assert.ok(analyzer.adapter instanceof LinkedArtAdapter, 'Should have adapter instance');
    })();

    await test('JsonLdAnalyzer: analyze structure', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const { url, data } = testData[0];
        const result = analyzer.analyze(data, url);

        assert.ok(result, 'Should return analysis result');
        assert.ok(Array.isArray(result.type), 'Should have type array');
        assert.ok(result.properties, 'Should have properties');
        assert.ok(Array.isArray(result.vocabularies), 'Should have vocabularies array');
        assert.ok(result.structure, 'Should have structure tree');
        console.log(`    Entity type: ${result.type.join(', ')}`);
        console.log(`    Properties: ${result.properties.length}`);
        console.log(`    Vocabularies: ${result.vocabularies.length}`);
    })();

    await test('JsonLdAnalyzer: extractEntityType uses adapter', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const types = analyzer.extractEntityType(data);
        assert.ok(Array.isArray(types), 'Should return array');
        assert.ok(types.length > 0, 'Should have types');
    })();

    await test('JsonLdAnalyzer: extractLabel uses adapter', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const label = analyzer.extractLabel(data);
        assert.ok(typeof label === 'string' || label === null, 'Should return string or null');
    })();

    await test('JsonLdAnalyzer: extractVocabularies', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const vocabs = analyzer.extractVocabularies(data);
        assert.ok(Array.isArray(vocabs), 'Should return array');
        // Check if any vocabularies were found
        if (vocabs.length > 0) {
            console.log(`    Vocabularies found: ${vocabs.map(v => v.source).join(', ')}`);
            // Verify each has required properties
            vocabs.forEach(v => {
                assert.ok(v.source, 'Should have source');
                assert.ok(v.name, 'Should have name');
                assert.ok(typeof v.count === 'number', 'Should have count');
                assert.ok(Array.isArray(v.examples), 'Should have examples array');
            });
        }
    })();

    await test('JsonLdAnalyzer: buildStructureTree', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const tree = analyzer.buildStructureTree(data);
        assert.ok(tree, 'Should return tree');
        assert.ok(tree.key === 'root', 'Should have root key');
        assert.ok(Array.isArray(tree.children), 'Should have children array');
        console.log(`    Tree depth: ${tree.depth}`);
        console.log(`    Children count: ${tree.children.length}`);
    })();

    await test('JsonLdAnalyzer: generateSummary', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const summary = analyzer.generateSummary(data);
        assert.ok(summary, 'Should return summary');
        assert.ok(summary.entityType, 'Should have entityType');
        assert.ok(typeof summary.propertyCount === 'number', 'Should have propertyCount');
        console.log(`    Summary: ${summary.label || summary.entityType} (${summary.propertyCount} properties)`);
    })();

    console.log('');

    // ========================================================================
    // Suite 3: CompleteParser Tests
    // ========================================================================
    console.log('📦 Suite 3: CompleteParser Tests');
    console.log('='.repeat(50));

    await test('CompleteParser: parseEntity with real data', async () => {
        if (testData.length === 0) {
            console.log('  ⏭ SKIP: No test data available');
            return;
        }
        const data = testData[0].data;
        const logMessages = new Set();
        const parsed = await parseEntity(data, mockFetch, logMessages, {
            resolveReferences: false, // Don't resolve refs for testing
            maxDepth: 2
        });

        assert.ok(parsed, 'Should return parsed entity');
        assert.strictEqual(parsed.type, 'entity', 'Should be entity type');
        assert.ok(parsed.properties, 'Should have properties');
        assert.ok(parsed.entityType, 'Should have entityType');
        console.log(`    Parsed type: ${parsed.entityType}`);
        console.log(`    Properties: ${Object.keys(parsed.properties).length}`);
    })();

    await test('CompleteParser: parseEntity with literal values', async () => {
        const testEntity = {
            type: 'TestObject',
            _label: 'Test Label',
            value: 42,
            content: 'test content'
        };
        const logMessages = new Set();
        const parsed = await parseEntity(testEntity, mockFetch, logMessages, {
            resolveReferences: false
        });

        assert.strictEqual(parsed.type, 'entity', 'Should be entity type');
        assert.strictEqual(parsed.label, 'Test Label', 'Should have label');
        assert.ok(parsed.properties, 'Should have properties');
    })();

    await test('CompleteParser: parseEntity with array', async () => {
        const testEntity = {
            type: 'TestObject',
            items: [
                { type: 'Item', _label: 'Item 1' },
                { type: 'Item', _label: 'Item 2' }
            ]
        };
        const logMessages = new Set();
        const parsed = await parseEntity(testEntity, mockFetch, logMessages, {
            resolveReferences: false
        });

        assert.strictEqual(parsed.type, 'entity', 'Should be entity type');
        assert.ok(parsed.properties.items, 'Should have items property');
        assert.strictEqual(parsed.properties.items.type, 'array', 'Items should be array type');
        assert.strictEqual(parsed.properties.items.items.length, 2, 'Should have 2 items');
    })();

    await test('CompleteParser: getParsedEntityStats', async () => {
        const testEntity = {
            type: 'TestObject',
            _label: 'Test Object',
            prop1: 'value1',
            prop2: 42,
            nested: { type: 'Nested', _label: 'Nested' }
        };
        const logMessages = new Set();
        const parsed = await parseEntity(testEntity, mockFetch, logMessages, {
            resolveReferences: false
        });
        const stats = getParsedEntityStats(parsed);

        assert.ok(stats, 'Should return stats');
        assert.strictEqual(stats.type, 'TestObject', 'Should have correct type');
        assert.strictEqual(stats.label, 'Test Object', 'Should have correct label');
        assert.ok(stats.propertyCount > 0, 'Should have properties');
        console.log(`    Stats: ${stats.propertyCount} properties, depth ${stats.maxDepth}`);
    })();

    console.log('');

    // ========================================================================
    // Suite 4: End-to-End Tests with Real Data
    // ========================================================================
    console.log('📦 Suite 4: End-to-End Tests with Real Data');
    console.log('='.repeat(50));

    for (const { url, data } of testData) {
        console.log(`\n  Testing: ${url}`);

        await test(`E2E: Full analysis pipeline for ${new URL(url).hostname}`, async () => {
            // Use analyzer
            const analysis = analyzer.analyze(data, url);
            assert.ok(analysis, 'Should complete analysis');
            assert.ok(analysis.type.length > 0, 'Should have entity type');
            assert.ok(analysis.properties.length > 0, 'Should have properties');

            console.log(`    Type: ${analysis.type.join(', ')}`);
            console.log(`    Label: ${analysis.label || 'N/A'}`);
            console.log(`    Properties: ${analysis.properties.length}`);
            console.log(`    Vocabularies: ${analysis.vocabularies.length}`);

            // Use parser
            const logMessages = new Set();
            const parsed = await parseEntity(data, mockFetch, logMessages, {
                resolveReferences: false,
                maxDepth: 2
            });
            assert.ok(parsed, 'Should complete parsing');
            assert.strictEqual(parsed.type, 'entity', 'Should be entity type');

            const stats = getParsedEntityStats(parsed);
            assert.ok(stats, 'Should get stats');

            console.log(`    Parsed: ${stats.propertyCount} properties, ${stats.nestedEntityCount} nested entities`);
        })();
    }

    console.log('');

    // ========================================================================
    // Summary
    // ========================================================================
    console.log('='.repeat(50));
    console.log('📊 Test Summary');
    console.log('='.repeat(50));
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📈 Total:  ${passed + failed}`);
    console.log(`🎯 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
    console.log('='.repeat(50));

    if (failed > 0) {
        console.log('\n❌ Some tests failed!');
        process.exit(1);
    } else {
        console.log('\n✅ All tests passed!');
        process.exit(0);
    }
}

// Run tests
runTests().catch(error => {
    console.error('💥 Fatal error running tests:', error);
    process.exit(1);
});
