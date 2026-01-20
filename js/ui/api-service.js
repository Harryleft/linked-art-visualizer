/**
 * API Service - Handles all external API requests
 * Provides a clean interface for fetching Linked Art data
 */

import { fetchWithTimeout } from '../utils/helpers.js';
import { CONFIG } from '../constants.js';

export class APIService {
    /**
     * Fetch Linked Art data from a URL
     * @param {string} url - The URL to fetch data from
     * @returns {Promise<Object>} The parsed JSON data
     * @throws {Error} If the request fails or times out
     */
    async fetchLinkedArtData(url) {
        // Use local CORS proxy for external URLs in development
        let fetchUrl = url;
        const isDev = import.meta.env.DEV;

        if (isDev && (url.startsWith('http://') || url.startsWith('https://'))) {
            // Use local Vite proxy for development
            fetchUrl = `/cors-proxy?url=${encodeURIComponent(url)}`;
        }

        // Fetch with timeout
        const response = await fetchWithTimeout(fetchUrl, {}, CONFIG.FETCH_TIMEOUT_MS);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * Validate if a URL is accessible
     * @param {string} url - URL to validate
     * @returns {Promise<boolean>} True if URL is accessible
     */
    async validateUrl(url) {
        try {
            await this.fetchLinkedArtData(url);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Fetch with retry logic
     * @param {string} url - URL to fetch
     * @param {number} retries - Number of retries (default: 3)
     * @returns {Promise<Object>} The parsed JSON data
     */
    async fetchWithRetry(url, retries = 3) {
        let lastError;

        for (let i = 0; i < retries; i++) {
            try {
                return await this.fetchLinkedArtData(url);
            } catch (error) {
                lastError = error;
                if (i < retries - 1) {
                    // Exponential backoff
                    await new Promise(resolve => setTimeout(resolve, CONFIG.FETCH_RETRY_DELAY_MS * (i + 1)));
                }
            }
        }

        throw lastError;
    }

    /**
     * Check if running in development mode
     * @returns {boolean} True if in development mode
     */
    isDevelopment() {
        return import.meta.env.DEV;
    }

    /**
     * Get the proxy URL for a given URL
     * @param {string} url - Original URL
     * @returns {string} Proxied URL for development
     */
    getProxyUrl(url) {
        if (this.isDevelopment() && (url.startsWith('http://') || url.startsWith('https://'))) {
            return `/cors-proxy?url=${encodeURIComponent(url)}`;
        }
        return url;
    }
}
