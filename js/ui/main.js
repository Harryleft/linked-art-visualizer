/**
 * Main UI Controller - Coordinates all UI modules
 * Refactored with modular architecture for better maintainability
 */

import { JsonLdAnalyzer } from '../jsonld-analyzer.js';
import { LanguageManager } from './language-manager.js';
import { InputHandler } from './input-handler.js';
import { ViewManager } from './view-manager.js';
import { CompleteEntityView } from './complete-entity-view.js';
import { DOMManager } from './dom-manager.js';
import { UIStateManager } from './ui-state-manager.js';
import { APIService } from './api-service.js';

export class UIController {
    constructor() {
        this.jsonldAnalyzer = new JsonLdAnalyzer();
        this.apiService = new APIService();
        this.currentUrl = '';
        this.rawJsonData = null;

        this.initDOM();
        this.initModules();
        this.attachEventListeners();
    }

    /**
     * Initialize DOM elements
     */
    initDOM() {
        this.domManager = new DOMManager();

        // Verify all elements exist
        const verification = this.domManager.verifyElements();
        if (!verification.valid) {
            console.warn('Missing DOM elements:', verification.missing);
        }

        // Get element collections
        const inputElements = this.domManager.getInputElements();
        const stateElements = this.domManager.getStateElements();

        // Store references
        this.urlInput = inputElements.urlInput;
        this.clearBtn = inputElements.clearBtn;
        this.analyzeBtn = inputElements.analyzeBtn;
        this.cancelBtn = inputElements.cancelBtn;
    }

    /**
     * Initialize all modules
     */
    initModules() {
        // State Manager
        const stateElements = this.domManager.getStateElements();
        this.stateManager = new UIStateManager(stateElements);

        // Language Manager
        this.languageManager = new LanguageManager();
        this.languageManager.init(document.querySelectorAll('.lang-btn'));

        // Input Handler
        this.inputHandler = new InputHandler({
            urlInput: this.urlInput,
            clearBtn: this.clearBtn,
            analyzeBtn: this.analyzeBtn
        });
        this.inputHandler.init();
        this.inputHandler.onAnalyze((url) => this.analyze(url));

        // View Manager
        const jsonldElements = this.domManager.getJsonLdElements();
        this.viewManager = new ViewManager(
            jsonldElements,
            this.jsonldAnalyzer,
            this.languageManager
        );
        this.viewManager.init();

        // Complete Entity View
        const completeElements = this.domManager.getCompleteElements();
        // Add loading reference
        completeElements.loading = stateElements.loading;
        this.completeEntityView = new CompleteEntityView(
            completeElements,
            this.languageManager
        );
        this.completeEntityView.init();

        // Event listeners for view changes
        window.addEventListener('view-changed', (e) => this.onViewChanged(e.detail.view));
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.cancelBtn.addEventListener('click', () => this.cancel());
    }

    /**
     * Handle view changes
     * @param {string} view - The view to switch to
     */
    onViewChanged(view) {
        if (view === 'jsonld' && this.rawJsonData) {
            this.viewManager.displayJsonLdStructure(this.rawJsonData);
        }

        if (view === 'complete' && this.rawJsonData) {
            this.completeEntityView.display(this.rawJsonData);
        }
    }

    /**
     * Analyze Linked Art data from URL
     * @param {string} url - The URL to analyze
     */
    async analyze(url) {
        this.stateManager.setLoading();

        try {
            // Fetch data using API service
            const rawData = await this.apiService.fetchLinkedArtData(url);

            // Store data
            this.rawJsonData = rawData;
            this.viewManager.setRawData(rawData);

            // Show results
            this.stateManager.setSuccess();

            // Display JSON-LD view by default
            this.viewManager.displayJsonLdStructure(rawData);

        } catch (error) {
            this.stateManager.setError(error.message);
        }
    }

    /**
     * Cancel current operation
     */
    cancel() {
        this.stateManager.hideLoading();
    }

    /**
     * Get current state (for testing/debugging)
     * @returns {Object} Current state
     */
    getState() {
        return {
            currentUrl: this.currentUrl,
            hasRawData: this.rawJsonData !== null,
            apiServiceMode: this.apiService.isDevelopment() ? 'development' : 'production'
        };
    }
}

// Initialize immediately when DOM is ready, or wait for DOMContentLoaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new UIController();
    });
} else {
    // DOM is already ready
    new UIController();
}
