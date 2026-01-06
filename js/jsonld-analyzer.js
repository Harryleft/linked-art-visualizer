/**
 * Linked Art JSON-LD Structure Analyzer (Refactored with Getty Library)
 *
 * This module now uses @thegetty/linkedart.js via the adapter for:
 * - Name/label extraction
 * - Classification filtering
 * - Type extraction
 * - Field normalization
 *
 * Project-specific features retained:
 * - JSON-LD structure tree visualization
 * - Vocabulary reference statistics
 * - Property analysis for display
 */

import { LinkedArtAdapter } from './linked-art-adapter.js';
import { CONFIG } from './constants.js';

export class JsonLdAnalyzer {
    constructor() {
        // Use Getty adapter for Linked Art operations
        this.adapter = new LinkedArtAdapter();

        // Linked Art entity types (project-specific - not in Getty library)
        this.entityTypes = {
            'HumanMadeObject': 'Human-Made Object (艺术品/文物)',
            'DigitalObject': 'Digital Object (数字对象)',
            'Person': 'Person (人物)',
            'Group': 'Group (团体/组织)',
            'Place': 'Place (地点)',
            'Actor': 'Actor (行动者)',
            'LinguisticObject': 'Linguistic Object (文本对象)',
            'VisualItem': 'Visual Item (视觉项目)',
            'InformationObject': 'Information Object (信息对象)',
            'Set': 'Set (集合)',
            'Collection': 'Collection (收藏)',
            'Activity': 'Activity (活动)',
            'Event': 'Event (事件)',
            'ConditionAssessment': 'Condition Assessment (状况评估)',
            'Identifier': 'Identifier (标识符)',
            'Name': 'Name (名称)',
            'Type': 'Type (类型)',
            'ProprietaryClass': 'Proprietary Class (专有类别)'
        };
    }

    /**
     * Analyze JSON-LD structure
     */
    analyze(data, url = '') {
        // Handle both direct data and wrapped responses
        const rootData = this.extractRootData(data);

        return {
            url,
            type: this.extractEntityType(rootData),
            label: this.extractLabel(rootData),
            id: this.extractId(rootData),
            properties: this.extractProperties(rootData),
            vocabularies: this.extractVocabularies(rootData),
            structure: this.buildStructureTree(rootData),
            context: this.extractContext(rootData)
        };
    }

    /**
     * Extract root data if wrapped
     */
    extractRootData(data) {
        // If data has @context at root, it's the root
        if (data && data['@context']) {
            return data;
        }
        return data;
    }

    /**
     * Extract entity type(s) using Getty adapter
     */
    extractEntityType(data) {
        return this.adapter.extractEntityTypes(data);
    }

    /**
     * Extract label/title using Getty adapter
     */
    extractLabel(data) {
        return this.adapter.getLabel(data);
    }

    /**
     * Extract primary ID using adapter
     */
    extractId(data) {
        return this.adapter.getId(data);
    }

    /**
     * Extract @context (project-specific)
     */
    extractContext(data) {
        const context = data['@context'];
        if (!context) return null;

        if (typeof context === 'string') {
            return { type: 'external', url: context };
        }

        if (typeof context === 'object') {
            return {
                type: 'embedded',
                terms: Object.keys(context).slice(0, CONFIG.MAX_CONTEXT_TERMS)
            };
        }

        return null;
    }

    /**
     * Extract all properties with better structure
     * Uses adapter for normalization
     */
    extractProperties(data, depth = 0, maxDepth = 4) {
        if (depth > maxDepth || !data || typeof data !== 'object') {
            return [];
        }

        const properties = [];
        const processedKeys = new Set(['@context']);

        // Process properties in a logical order
        const priorityKeys = ['id', 'type', '@type', '_label', 'label', 'identified_by', 'classified_as'];
        const otherKeys = Object.keys(data).filter(k => !processedKeys.has(k));

        for (const key of [...priorityKeys, ...otherKeys].filter(k => data[k] !== undefined)) {
            if (processedKeys.has(key) && !priorityKeys.includes(key)) continue;
            processedKeys.add(key);

            const value = data[key];
            const propInfo = this.analyzeProperty(key, value, depth, maxDepth);
            if (propInfo) {
                properties.push(propInfo);
            }
        }

        return properties;
    }

    /**
     * Analyze a single property
     * Uses adapter for value/content extraction and vocabulary identification
     */
    analyzeProperty(key, value, depth, maxDepth) {
        const propInfo = {
            name: key,
            type: this.getValueType(value),
            hasArray: Array.isArray(value),
            depth: depth
        };

        // Special handling for known Linked Art properties
        propInfo.description = this.getPropertyDescription(key);

        // Extract ID if present
        if (value && typeof value === 'object' && value.id && typeof value.id === 'string') {
            propInfo.id = value.id;
            propInfo.idType = this.adapter.identifyVocabulary(value.id);
        }

        // Extract type for objects
        if (value && typeof value === 'object' && value.type) {
            propInfo.valueType = Array.isArray(value.type) ? value.type : [value.type];
        }

        // Extract label for objects
        if (value && typeof value === 'object' && value._label) {
            propInfo.label = value._label;
        }

        // Handle nested objects
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            const nested = this.extractProperties(value, depth + 1, maxDepth);
            propInfo.nested = nested;
            propInfo.nestedCount = nested.length;
        }
        // Handle arrays
        else if (Array.isArray(value) && value.length > 0) {
            propInfo.arrayCount = value.length;

            // Show structure of first item if it's an object
            if (typeof value[0] === 'object' && value[0] !== null) {
                const nested = this.extractProperties(value[0], depth + 1, maxDepth);
                propInfo.nestedSample = nested;
            }

            // Check if all items are same type
            if (value.length > 0 && value[0] && value[0].type) {
                propInfo.itemTypes = [...new Set(value.map(v => v?.type).filter(Boolean))];
            }
        }
        // Handle primitive values - use adapter for value/content extraction
        else if (value !== null && typeof value !== 'object') {
            propInfo.value = this.formatPrimitiveValue(value);
        }

        return propInfo;
    }

    /**
     * Get description for Linked Art properties (project-specific)
     */
    getPropertyDescription(key) {
        const descriptions = {
            'id': 'Unique identifier URI',
            'type': 'Entity type',
            '_label': 'Human-readable label',
            'identified_by': 'Identifiers and names for this entity',
            'classified_as': 'Classification terms from controlled vocabularies',
            'referred_to_by': 'Linguistic objects referring to this entity',
            'subject_of': 'Resources about this entity',
            'produced_by': 'Production event information',
            'carried_out_by': 'Who performed the action',
            'timespan': 'Time period information',
            'created_by': 'Creation event',
            'used_for': 'Purpose or use',
            'digitally_carried_by': 'Digital format carrier',
            'access_point': 'Access URL',
            'member_of': 'Collection or set membership',
            'represents': 'What this entity represents',
            'shows': 'Visual content shown',
            'about': 'Subject matter',
            'depicts': 'Visual depiction'
        };
        return descriptions[key];
    }

    /**
     * Get the type of a value
     */
    getValueType(value) {
        if (value === null) return 'null';
        if (Array.isArray(value)) return 'array';
        return typeof value;
    }

    /**
     * Format primitive value for display
     */
    formatPrimitiveValue(value) {
        if (typeof value === 'string') {
            if (value.length > 80) {
                return value.substring(0, 77) + '...';
            }
            return value;
        }
        return String(value);
    }

    /**
     * Extract all vocabulary references (project-specific feature)
     * Uses adapter for vocabulary identification
     */
    extractVocabularies(data, maxDepth = 5) {
        const vocabRefs = new Map();
        this.scanForVocabularies(data, vocabRefs, '', 0, maxDepth);

        return Array.from(vocabRefs.entries())
            .map(([source, refs]) => ({
                source,
                name: this.adapter.getVocabularyName(source),
                count: refs.length,
                examples: refs
            }))
            .filter(v => v.count > 0)
            .sort((a, b) => b.count - a.count);
    }

    /**
     * Recursively scan for vocabulary references
     * Uses adapter for vocabulary identification
     */
    scanForVocabularies(obj, results, path = '', depth = 0, maxDepth = 5) {
        if (depth > maxDepth || !obj || typeof obj !== 'object') return;

        // Handle arrays
        if (Array.isArray(obj)) {
            obj.forEach((item, index) => {
                this.scanForVocabularies(item, results, `${path}[${index}]`, depth, maxDepth);
            });
            return;
        }

        // Handle objects
        for (const [key, value] of Object.entries(obj)) {
            const currentPath = path ? `${path}.${key}` : key;

            // Check for vocabulary URLs in id fields
            if (key === 'id' && typeof value === 'string') {
                const vocab = this.adapter.identifyVocabulary(value);
                if (vocab) {
                    if (!results.has(vocab)) {
                        results.set(vocab, []);
                    }
                    results.get(vocab).push({
                        path: currentPath.replace('.id', ''),
                        uri: value,
                        context: this.getParentContext(path)
                    });
                }
            }

            // Check classified_as for vocabularies
            if (key === 'classified_as' && Array.isArray(value)) {
                value.forEach(item => {
                    if (item && item.id && typeof item.id === 'string') {
                        const vocab = this.adapter.identifyVocabulary(item.id);
                        if (vocab) {
                            if (!results.has(vocab)) {
                                results.set(vocab, []);
                            }
                            results.get(vocab).push({
                                path: currentPath,
                                uri: item.id,
                                label: item._label || item.type || '',
                                context: this.getParentContext(path)
                            });
                        }
                    }
                });
            }

            // Recurse into nested values
            if (value && typeof value === 'object') {
                this.scanForVocabularies(value, results, currentPath, depth + 1, maxDepth);
            }
        }
    }

    /**
     * Get parent context for a vocabulary reference (project-specific)
     */
    getParentContext(path) {
        // Simplify path to show where the vocab is used
        if (path.includes('classified_as')) return 'Classification';
        if (path.includes('identified_by')) return 'Identifier';
        if (path.includes('carried_out_by')) return 'Actor';
        if (path.includes('timespan')) return 'Timespan';
        if (path.includes('produced_by')) return 'Production';
        return 'Property';
    }

    /**
     * Build a structure tree for visualization (project-specific feature)
     * Uses adapter for vocabulary identification
     */
    buildStructureTree(data, maxDepth = Infinity) {
        return this.buildTreeNode(data, null, '', 0, maxDepth);
    }

    /**
     * Build a single tree node (project-specific)
     */
    buildTreeNode(obj, parentKey, path = '', depth = 0, maxDepth = Infinity) {
        if (depth > maxDepth || !obj || typeof obj !== 'object') {
            return null;
        }

        const node = {
            key: parentKey || 'root',
            path: path || 'root',
            depth: depth,
            children: []
        };

        // Add type info
        if (obj.type && !Array.isArray(obj.type)) {
            node.type = obj.type;
            node.nodeType = this.getEntityTypeLabel(obj.type);
        }

        // Add @type if different from type
        if (obj['@type'] && obj['@type'] !== obj.type) {
            node.jsonldType = obj['@type'];
        }

        // Add label
        if (obj._label) {
            node.label = obj._label;
        }

        // Add id if present
        if (obj.id && typeof obj.id === 'string') {
            node.id = obj.id;
            node.idType = this.adapter.identifyVocabulary(obj.id);
        }

        // Process children
        const childKeys = Object.keys(obj);

        for (const key of childKeys) {
            const value = obj[key];
            const childPath = path ? `${path}.${key}` : key;

            const child = {
                key: key,
                path: childPath
            };

            // Handle @context - show actual content
            if (key === '@context') {
                child.isContext = true;
                if (typeof value === 'string') {
                    child.value = value;
                    child.contextType = 'external';
                } else if (typeof value === 'object') {
                    child.contextType = 'embedded';
                    child.contextMappings = [];
                    for (const [term, mapping] of Object.entries(value)) {
                        child.contextMappings.push({
                            term: term,
                            mapping: typeof mapping === 'string' ? mapping : JSON.stringify(mapping)
                        });
                    }
                } else {
                    child.value = String(value);
                }
                node.children.push(child);
                continue;
            }

            const valueType = this.getValueType(value);
            child.type = valueType;

            // Add value for primitives
            if (value !== null && typeof value !== 'object') {
                child.value = this.formatPrimitiveValue(value);
            }
            // Add label for objects
            else if (value && typeof value === 'object' && value._label) {
                child.label = value._label;
            }

            // Add id for objects with id - use adapter
            if (value && typeof value === 'object' && value.id && typeof value.id === 'string') {
                child.id = value.id;
                child.idType = this.adapter.identifyVocabulary(value.id);
            }

            // Add type info for typed objects
            if (value && typeof value === 'object' && value.type) {
                child.objectType = Array.isArray(value.type) ? value.type[0] : value.type;
            }

            // Handle arrays
            if (Array.isArray(value)) {
                child.isArray = true;
                child.length = value.length;
                child.arrayItems = [];

                value.forEach((item, index) => {
                    if (typeof item === 'object' && item !== null) {
                        const indexedNode = this.buildTreeNode(
                            item,
                            `${key}[${index}]`,
                            childPath + `[${index}]`,
                            depth + 1,
                            maxDepth
                        );
                        if (indexedNode) {
                            child.arrayItems.push({
                                index: index,
                                node: indexedNode
                            });
                        }
                    } else {
                        child.arrayItems.push({
                            index: index,
                            value: item,
                            isPrimitive: true
                        });
                    }
                });

                // Keep first element in children for backward compatibility
                if (child.arrayItems.length > 0 && child.arrayItems[0].node && child.arrayItems[0].node.children) {
                    child.children = child.arrayItems[0].node.children;
                }
            }
            // Recurse for objects
            else if (value && typeof value === 'object' && value !== null && !Array.isArray(value)) {
                const nestedNode = this.buildTreeNode(value, key, childPath, depth + 1, maxDepth);
                if (nestedNode && nestedNode.children) {
                    child.children = nestedNode.children;
                }
            }

            node.children.push(child);
        }

        return node;
    }

    /**
     * Get human-readable label for entity type (project-specific)
     */
    getEntityTypeLabel(type) {
        return this.entityTypes[type] || type;
    }

    /**
     * Generate a summary of the JSON-LD structure
     */
    generateSummary(data) {
        const analysis = this.analyze(data);

        return {
            entityType: analysis.type.join(', ') || 'Unknown',
            label: analysis.label || 'No label',
            propertyCount: analysis.properties.length,
            vocabularySources: analysis.vocabularies.map(v => v.name).join(', ') || 'None',
            hasContext: !!data['@context'],
            hasId: !!data.id
        };
    }
}
