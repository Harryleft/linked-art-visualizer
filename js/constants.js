/**
 * Application Constants
 * Centralized configuration values to avoid magic numbers/strings
 */

// ============================================
// Configuration Constants
// ============================================

export const CONFIG = {
    // Display limits
    MAX_CONTEXT_TERMS: 15,
    MAX_TREE_DEPTH: 4,
    MAX_SUMMARY_LENGTH: 80,

    // Search & Filter
    SEARCH_DEBOUNCE_MS: 300,

    // Network
    FETCH_TIMEOUT_MS: 30000,
    FETCH_MAX_RETRIES: 3,
    FETCH_RETRY_DELAY_MS: 1000,

    // Parsing
    DEFAULT_PARSE_DEPTH: 3,
    MAX_PARSE_DEPTH: 10
};

// ============================================
// CSS Class Names
// ============================================

export const CLASS_NAMES = {
    // Visibility states
    HIDDEN: 'hidden',
    ACTIVE: 'active',
    VISIBLE: 'visible',

    // Tree/Node states
    COLLAPSED: 'collapsed',
    EXPANDED: 'expanded',

    // Component states
    LOADING: 'loading',
    ERROR: 'error',
    DISABLED: 'disabled',

    // Modal states
    MODAL_VISIBLE: 'modal--visible',
    MODAL_HIDDEN: 'modal--hidden'
};

// ============================================
// Getty AAT Vocabulary IDs
// ============================================

export const AAT_VOCAB_IDS = {
    // Name types
    PREFERRED_TITLE: 'http://vocab.getty.edu/aat/300404670',
    ALTERNATE_TITLE: 'http://vocab.getty.edu/aat/300417193',
    TITLE: 'http://vocab.getty.edu/aat/300404670',

    // Identifier types
    ACCESSION_NUMBER: 'http://vocab.getty.edu/aat/300312355',
    IDENTIFIER: 'http://vocab.getty.edu/aat/300404626',

    // Classification types
    WORK_TYPE: 'http://vocab.getty.edu/aat/300435443',
    CLASSIFICATION: 'http://vocab.getty.edu/aat/300435443',

    // Material/Technique
    MATERIAL: 'http://vocab.getty.edu/aat/300010358',
    TECHNIQUE: 'http://vocab.getty.edu/aat/300053243',

    // Rights
    RIGHTS_STATEMENT: 'http://vocab.getty.edu/aat/300435525',
    COPYRIGHT: 'http://vocab.getty.edu/aat/300435525'
};

// ============================================
// Entity Type Mappings
// ============================================

export const ENTITY_TYPE_LABELS = {
    'HumanMadeObject': 'Physical Object',
    'DigitalObject': 'Digital Object',
    'Person': 'Person',
    'Group': 'Group/Organization',
    'Place': 'Place',
    'VisualItem': 'Visual Work',
    'LinguisticObject': 'Textual Work',
    'PropositionalObject': 'Abstract Work',
    'Set': 'Set/Collection',
    'Activity': 'Activity',
    'Event': 'Event',
    'Type': 'Concept/Type',
    'TimeSpan': 'Time Span',
    'Name': 'Name',
    'Identifier': 'Identifier',
    'Dimension': 'Dimension',
    'Material': 'Material',
    'Language': 'Language',
    'MeasurementUnit': 'Measurement Unit',
    'Currency': 'Currency',
    'Right': 'Right'
};

// ============================================
// Simple Data Types
// ============================================

export const SIMPLE_TYPES = ['string', 'number', 'boolean'];

// ============================================
// Vocabulary Source Mappings
// ============================================

export const VOCABULARY_NAMES = {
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

// ============================================
// Helper Functions
// ============================================

/**
 * Get friendly name for entity type
 */
export function getEntityTypeLabel(type) {
    return ENTITY_TYPE_LABELS[type] || type;
}

/**
 * Get vocabulary display name
 */
export function getVocabularyName(key) {
    return VOCABULARY_NAMES[key] || key.toUpperCase();
}

/**
 * Check if value is a simple type
 */
export function isSimpleType(value) {
    const type = typeof value;
    return SIMPLE_TYPES.includes(type);
}
