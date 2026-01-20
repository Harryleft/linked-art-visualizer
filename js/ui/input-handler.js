/**
 * Input Handler - Manages URL input and validation
 */

export class InputHandler {
    constructor(elements) {
        this.urlInput = elements.urlInput;
        this.clearBtn = elements.clearBtn;
        this.analyzeBtn = elements.analyzeBtn;
        this.onAnalyzeCallback = null;
    }

    init() {
        // Input event for regular typing
        this.urlInput.addEventListener('input', () => this.onInput());

        // Paste event for handling URL pasting
        this.urlInput.addEventListener('paste', () => {
            // Use setTimeout to ensure pasted content is inserted into input
            setTimeout(() => this.onInput(), 0);
        });

        // Change event for handling changes when input loses focus
        this.urlInput.addEventListener('change', () => this.onInput());

        // Keydown event for Enter key support
        this.urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !this.analyzeBtn.disabled) {
                this.triggerAnalyze();
            }
        });

        this.clearBtn.addEventListener('click', () => {
            this.urlInput.value = '';
            this.urlInput.focus();
            this.onInput();
        });

        this.analyzeBtn.addEventListener('click', () => this.triggerAnalyze());
    }

    onAnalyze(callback) {
        this.onAnalyzeCallback = callback;
    }

    onInput() {
        const url = this.urlInput.value.trim();
        const isValid = this.isValidUrl(url);

        // Debug logging for troubleshooting
        console.log('[InputHandler] URL validation:', { url, isValid });

        this.analyzeBtn.disabled = !isValid;

        if (url !== this.getUrl()) {
            this.setUrl(url);
            window.dispatchEvent(new CustomEvent('input-changed', { detail: { url } }));
        }
    }

    triggerAnalyze() {
        if (this.onAnalyzeCallback) {
            this.onAnalyzeCallback(this.getUrl());
        }
    }

    getUrl() {
        return this.urlInput.value.trim();
    }

    setUrl(url) {
        this.urlInput.value = url;
    }

    isValidUrl(url) {
        try {
            new URL(url);
            return url.startsWith('http://') || url.startsWith('https://');
        } catch {
            return false;
        }
    }

    setAnalyzeEnabled(enabled) {
        this.analyzeBtn.disabled = !enabled;
    }
}
