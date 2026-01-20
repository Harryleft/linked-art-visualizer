/**
 * UI State Manager - Manages UI visibility states
 * Handles loading, error, and results display states
 */

export class UIStateManager {
    constructor(elements) {
        this.loading = elements.loading;
        this.error = elements.error;
        this.errorMessage = elements.errorMessage;
        this.results = elements.results;
    }

    /**
     * Show loading state
     */
    showLoading() {
        this.loading.classList.remove('hidden');
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        this.loading.classList.add('hidden');
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.errorMessage.textContent = message;
        this.error.classList.remove('hidden');
    }

    /**
     * Hide error state
     */
    hideError() {
        this.error.classList.add('hidden');
    }

    /**
     * Show results section
     */
    showResults() {
        this.results.classList.remove('hidden');
    }

    /**
     * Hide results section
     */
    hideResults() {
        this.results.classList.add('hidden');
    }

    /**
     * Reset all states to initial
     */
    reset() {
        this.hideLoading();
        this.hideError();
        this.hideResults();
    }

    /**
     * Set state for loading
     */
    setLoading() {
        this.reset();
        this.showLoading();
    }

    /**
     * Set state for error
     * @param {string} message - Error message
     */
    setError(message) {
        this.hideLoading();
        this.showError(message);
    }

    /**
     * Set state for success (show results)
     */
    setSuccess() {
        this.hideLoading();
        this.showResults();
    }
}
