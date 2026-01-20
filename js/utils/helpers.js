/**
 * Shared Utility Functions
 * Common utilities used across multiple modules
 */

import { CONFIG } from '../constants.js';

// ============================================
// HTML/String Utilities
// ============================================

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
export function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    const string = String(str);
    return string
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Truncate string to max length
 * @param {string} str - String to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated string
 */
export function truncate(str, maxLength = CONFIG.MAX_SUMMARY_LENGTH) {
    if (!str) return '';
    const string = String(str);
    if (string.length <= maxLength) return string;
    return string.substring(0, maxLength - 3) + '...';
}

// ============================================
// Function Utilities
// ============================================

/**
 * Create a debounced function that delays invocation
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = CONFIG.SEARCH_DEBOUNCE_MS) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Create a throttled function that limits invocation rate
 * @param {Function} func - Function to throttle
 * @param {number} limit - Minimum time between invocations
 * @returns {Function} Throttled function
 */
export function throttle(func, limit = 100) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============================================
// DOM Utilities
// ============================================

/**
 * Batch DOM updates using DocumentFragment
 * @param {HTMLElement[]} elements - Elements to append
 * @param {HTMLElement} container - Container element
 */
export function batchAppend(elements, container) {
    const fragment = document.createDocumentFragment();
    elements.forEach(el => fragment.appendChild(el));
    container.appendChild(fragment);
}

/**
 * Remove all children from element
 * @param {HTMLElement} element - Element to clear
 */
export function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

/**
 * Query elements with caching
 */
export class CachedQuery {
    constructor(root = document) {
        this.root = root;
        this.cache = new Map();
    }

    querySelector(selector) {
        if (!this.cache.has(selector)) {
            this.cache.set(selector, this.root.querySelector(selector));
        }
        return this.cache.get(selector);
    }

    querySelectorAll(selector) {
        if (!this.cache.has(selector)) {
            this.cache.set(selector, Array.from(this.root.querySelectorAll(selector)));
        }
        return this.cache.get(selector);
    }

    clear() {
        this.cache.clear();
    }
}

// ============================================
// Event Listener Utilities
// ============================================

/**
 * Track event listeners for cleanup
 */
export class EventTracker {
    constructor() {
        this.listeners = [];
    }

    add(element, event, handler, options = false) {
        element.addEventListener(event, handler, options);
        this.listeners.push({ element, event, handler, options });
    }

    removeAll() {
        this.listeners.forEach(({ element, event, handler, options }) => {
            element.removeEventListener(event, handler, options);
        });
        this.listeners = [];
    }
}

// ============================================
// Validation Utilities
// ============================================

/**
 * Check if value is a valid URL
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid URL
 */
export function isValidUrl(url) {
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

/**
 * Check if value is a plain object (not array, null, etc.)
 * @param {*} value - Value to check
 * @returns {boolean} True if plain object
 */
export function isPlainObject(value) {
    if (value === null || typeof value !== 'object') return false;
    if (Array.isArray(value)) return false;
    return Object.prototype.toString.call(value) === '[object Object]';
}

// ============================================
// Async Utilities
// ============================================

/**
 * Fetch with timeout
 * @param {string} url - URL to fetch
 * @param {object} options - Fetch options
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Response>} Fetch response
 */
export async function fetchWithTimeout(url, options = {}, timeout = CONFIG.FETCH_TIMEOUT_MS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error(`Request timeout after ${timeout}ms`);
        }
        throw error;
    }
}

/**
 * Fetch with retry logic
 * @param {string} url - URL to fetch
 * @param {object} options - Fetch options
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Response>} Fetch response
 */
export async function fetchWithRetry(url, options = {}, maxRetries = CONFIG.FETCH_MAX_RETRIES) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(url, {
                ...options,
                signal: AbortSignal.timeout(CONFIG.FETCH_TIMEOUT_MS)
            });
            return response;
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            // Exponential backoff
            await new Promise(r => setTimeout(r, CONFIG.FETCH_RETRY_DELAY_MS * (i + 1)));
        }
    }
}

/**
 * Delay execution
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
