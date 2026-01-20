/**
 * DOM Manager - Centralized DOM element management
 * Provides convenient access to all DOM elements used by the UI
 */

export class DOMManager {
    constructor() {
        this.elements = null;
        this.jsonldElements = null;
        this.completeElements = null;
        this.initElements();
    }

    /**
     * Initialize all DOM element references
     */
    initElements() {
        // Input elements
        this.elements = {
            urlInput: document.getElementById('url-input'),
            clearBtn: document.getElementById('clear-btn'),
            analyzeBtn: document.getElementById('analyze-btn'),
            cancelBtn: document.getElementById('cancel-btn')
        };

        // Display state elements
        this.stateElements = {
            loading: document.getElementById('loading'),
            error: document.getElementById('error'),
            errorMessage: document.getElementById('error-message'),
            results: document.getElementById('results')
        };

        // JSON-LD view elements
        this.jsonldElements = {
            jsonldEntityType: document.getElementById('jsonld-entity-type'),
            jsonldPropertyCount: document.getElementById('jsonld-property-count'),
            jsonldVocabSources: document.getElementById('jsonld-vocab-sources'),
            jsonldVocabList: document.getElementById('jsonld-vocab-list'),
            jsonldTree: document.getElementById('jsonld-tree')
        };

        // Complete Entity view elements
        this.completeElements = {
            completeSearch: document.getElementById('complete-search'),
            propertyGrid: document.getElementById('property-grid'),
            detailModal: document.getElementById('detail-modal'),
            modalTitle: document.getElementById('modal-title'),
            modalBody: document.getElementById('modal-body'),
            modalBreadcrumb: document.getElementById('modal-breadcrumb'),
            closeModalBtn: document.getElementById('close-modal')
        };
    }

    /**
     * Get input elements
     * @returns {Object} Input elements
     */
    getInputElements() {
        return this.elements;
    }

    /**
     * Get state elements for UIStateManager
     * @returns {Object} State elements
     */
    getStateElements() {
        return this.stateElements;
    }

    /**
     * Get JSON-LD view elements
     * @returns {Object} JSON-LD elements
     */
    getJsonLdElements() {
        return this.jsonldElements;
    }

    /**
     * Get Complete Entity view elements
     * @returns {Object} Complete elements
     */
    getCompleteElements() {
        return this.completeElements;
    }

    /**
     * Get all elements as a single object
     * @returns {Object} All elements
     */
    getAllElements() {
        return {
            ...this.elements,
            ...this.stateElements,
            jsonldElements: this.jsonldElements,
            completeElements: this.completeElements
        };
    }

    /**
     * Verify all required elements exist
     * @returns {Object} Object with missing elements list
     */
    verifyElements() {
        const missing = [];
        const allElements = this.getAllElements();

        const checkElements = (obj, prefix = '') => {
            for (const [key, value] of Object.entries(obj)) {
                if (value === null) {
                    missing.push(prefix + key);
                } else if (typeof value === 'object' && !value.nodeType) {
                    checkElements(value, prefix + key + '.');
                }
            }
        };

        checkElements(allElements);

        return {
            valid: missing.length === 0,
            missing: missing
        };
    }
}
