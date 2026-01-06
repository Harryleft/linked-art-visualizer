/**
 * LinkedArt Adapter - Wrapper for @thegetty/linkedart.js
 *
 * This adapter wraps the official Getty LinkedArt library and adds
 * project-specific extensions for the Linked Art Visualizer.
 *
 * Getty library provides:
 * - normalizeFieldToArray - Normalizes undefined/literal/object/array to array
 * - normalizeFieldWithParts - Normalizes fields with parts structure
 * - getValueOrContent - Extracts value or content from objects
 * - getPrimaryName - Gets primary name with language filtering
 * - getClassifiedAs - Gets items classified by a specific term
 * - getClassifiedBy - Gets items with multiple classifications (AND/OR)
 * - getValuesByClassification - Gets values with classification filtering
 */

import {
    normalizeFieldToArray,
    normalizeFieldWithParts,
    getValueOrContent,
    getPrimaryName,
    getPrimaryNames,
    getClassifiedAs,
    getClassifiedBy,
    getValuesByClassification,
    getClassified,
    getClassifiedAsWithClassification,
    getObjectsClassifiedAsWithClassification,
    getAccessionNumbers,
    getDimensionsDescriptions,
    getDigitalImages,
    getRightsStatements,
    getMaterialStatements,
    getProductionTimespans,
    getWorkTypes,
    getClassifications,
    getCarriedOutBy,
    doesObjectLanguageMatch,
    getLanguageId
} from '@thegetty/linkedart.js';

/**
 * LinkedArt Adapter Class
 * Wraps Getty library with project-specific extensions
 */
export class LinkedArtAdapter {
    constructor() {
        // Getty AAT vocabulary IDs for common classifications
        this.aatIds = {
            // Name types
            preferredTitle: 'http://vocab.getty.edu/aat/300404670',
            alternateTitle: 'http://vocab.getty.edu/aat/300417193',
            title: 'http://vocab.getty.edu/aat/300404670',

            // Identifier types
            accessionNumber: 'http://vocab.getty.edu/aat/300312355',
            identifier: 'http://vocab.getty.edu/aat/300404626',

            // Classification types
            workType: 'http://vocab.getty.edu/aat/300435443',
            classification: 'http://vocab.getty.edu/aat/300435443',

            // Material/Technique
            material: 'http://vocab.getty.edu/aat/300010358',
            technique: 'http://vocab.getty.edu/aat/300053243',

            // Rights
            rightsStatement: 'http://vocab.getty.edu/aat/300435525',
            copyright: 'http://vocab.getty.edu/aat/300435525'
        };
    }

    // ========== Basic Helpers (from Getty library) ==========

    /**
     * Normalize a field to an array
     * Handles: undefined, literal, object, array → array
     */
    normalizeFieldToArray(obj, field) {
        return normalizeFieldToArray(obj, field);
    }

    /**
     * Normalize a field with parts structure
     * Handles fields that may have 'part' array or direct structure
     */
    normalizeFieldWithParts(obj, field) {
        return normalizeFieldWithParts(obj, field);
    }

    /**
     * Get value or content from an object
     * Handles both numeric (value) and text (content) fields
     */
    getValueOrContent(obj) {
        return getValueOrContent(obj);
    }

    // ========== Name & Label Helpers ==========

    /**
     * Get primary name/title
     * Uses Getty's getPrimaryName with defaults
     */
    getPrimaryName(obj, options = {}) {
        return getPrimaryName(obj, options);
    }

    /**
     * Get all names
     */
    getPrimaryNames(obj, options = {}) {
        return getPrimaryNames(obj, options);
    }

    /**
     * Get label - tries multiple sources
     */
    getLabel(obj) {
        if (!obj) return null;

        // Fallback to _label first (most common in Linked Art)
        if (obj._label) return obj._label;

        // Try Getty's primary name for identified_by structures
        // Note: getPrimaryName returns "Unknown" string when not found
        const primaryName = getPrimaryName(obj);
        if (primaryName && primaryName !== 'Unknown' && primaryName !== 'unknown') {
            return primaryName;
        }

        // Fallback to label
        if (obj.label) return obj.label;

        // Fallback to name
        if (obj.name) return obj.name;

        return null;
    }

    // ========== Classification Helpers ==========

    /**
     * Get items classified by a specific term
     */
    getClassifiedAs(arr, classification) {
        return getClassifiedAs(arr, classification);
    }

    /**
     * Get items with multiple classifications (AND by default)
     */
    getClassifiedBy(arr, classifications, options = {}) {
        return getClassifiedBy(arr, classifications, options);
    }

    /**
     * Get values from items with classification
     */
    getValuesByClassification(arr, classifications, options = {}) {
        return getValuesByClassification(arr, classifications, options);
    }

    /**
     * Low-level classification filtering
     */
    getClassified(arr, classifications, options = {}) {
        return getClassified(arr, classifications, options);
    }

    // ========== Object Field Accessors (from Getty library) ==========

    /**
     * Get accession numbers
     */
    getAccessionNumbers(obj) {
        return getAccessionNumbers(obj);
    }

    /**
     * Get dimensions descriptions
     */
    getDimensionsDescriptions(obj) {
        return getDimensionsDescriptions(obj);
    }

    /**
     * Get digital images
     */
    getDigitalImages(obj) {
        return getDigitalImages(obj);
    }

    /**
     * Get rights statements
     */
    getRightsStatements(obj) {
        return getRightsStatements(obj);
    }

    /**
     * Get material statements
     */
    getMaterialStatements(obj) {
        return getMaterialStatements(obj);
    }

    /**
     * Get production timespans
     */
    getProductionTimespans(obj) {
        return getProductionTimespans(obj);
    }

    /**
     * Get work types
     */
    getWorkTypes(obj) {
        return getWorkTypes(obj);
    }

    /**
     * Get classifications
     */
    getClassifications(obj) {
        return getClassifications(obj);
    }

    /**
     * Get carried out by (creators)
     */
    getCarriedOutBy(obj) {
        return getCarriedOutBy(obj);
    }

    // ========== Language Helpers ==========

    /**
     * Check if object matches language
     */
    doesObjectLanguageMatch(obj, language) {
        return doesObjectLanguageMatch(obj, language);
    }

    /**
     * Get language ID
     */
    getLanguageId(languageCode) {
        return getLanguageId(languageCode);
    }

    // ========== Project-Specific Extensions ==========

    /**
     * Extract all types from classified_as
     * Recursively extracts type labels
     */
    extractTypesFromClassifiedAs(classifiedAs) {
        const types = new Set();
        const items = normalizeFieldToArray({ classified_as: classifiedAs }, 'classified_as');

        items.forEach(item => {
            if (!item) return;

            // Add type/label if present
            if (item.type === 'Type' || item._label) {
                const label = item._label || item.id;
                if (label && typeof label === 'string') {
                    types.add(`Type: ${label}`);
                }
            }

            // Recurse into nested classified_as
            if (item.classified_as) {
                const nestedTypes = this.extractTypesFromClassifiedAs(item.classified_as);
                nestedTypes.forEach(t => types.add(t));
            }
        });

        return Array.from(types);
    }

    /**
     * Identify vocabulary from URL
     * Project-specific extension - not in Getty library
     */
    identifyVocabulary(url) {
        if (!url || typeof url !== 'string') return null;

        // Getty vocabularies
        if (url.includes('vocab.getty.edu')) {
            if (url.includes('/aat/')) return 'aat';
            if (url.includes('/tgn/')) return 'tgn';
            if (url.includes('/ulan/')) return 'ulan';
        }

        // Library of Congress
        if (url.includes('id.loc.gov')) return 'lc';

        // Wikidata
        if (url.includes('wikidata.org')) return 'wikidata';

        // VIAF
        if (url.includes('viaf.org')) return 'viaf';

        // ORCID
        if (url.includes('orcid.org')) return 'orcid';

        // GeoNames
        if (url.includes('geonames.org')) return 'geonames';

        // ISNI
        if (url.includes('isni.org')) return 'isni';

        // DNB (German National Library)
        if (url.includes('dnb.de')) return 'dnb';

        // BNC (British Library)
        if (url.includes('bnb.bl.uk')) return 'bnc';

        return null;
    }

    /**
     * Get vocabulary display name
     */
    getVocabularyName(key) {
        const vocabularies = {
            'aat': 'Getty AAT (Art & Architecture Thesaurus)',
            'tgn': 'Getty TGN (Thesaurus of Geographic Names)',
            'ulan': 'Getty ULAN (Union List of Artist Names)',
            'wikidata': 'Wikidata',
            'viaf': 'VIAF (Virtual International Authority File)',
            'orcid': 'ORCID',
            'geonames': 'GeoNames',
            'lc': 'Library of Congress',
            'dnb': 'German National Library',
            'bnc': 'British National Bibliography',
            'isni': 'ISNI (International Standard Name Identifier)'
        };
        return vocabularies[key] || key.toUpperCase();
    }

    /**
     * Extract entity type(s) from object
     * Combines @type, type, and classified_as
     */
    extractEntityTypes(data) {
        const types = new Set();

        // Check @type (JSON-LD standard)
        if (data['@type']) {
            const arr = normalizeFieldToArray(data, '@type');
            arr.forEach(t => types.add(t));
        }

        // Check type property (Linked Art)
        if (data.type) {
            const arr = normalizeFieldToArray(data, 'type');
            arr.forEach(t => types.add(t));
        }

        // Check classified_as for type information
        if (data.classified_as) {
            const typeLabels = this.extractTypesFromClassifiedAs(data.classified_as);
            typeLabels.forEach(t => types.add(t));
        }

        return Array.from(types);
    }

    /**
     * Get ID from object
     */
    getId(obj) {
        if (obj.id && typeof obj.id === 'string') {
            return obj.id;
        }
        return null;
    }
}

// Export singleton instance for convenience
export const linkedArt = new LinkedArtAdapter();
