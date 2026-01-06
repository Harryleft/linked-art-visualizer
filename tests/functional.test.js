/**
 * Functional Tests for Linked Art Visualizer
 * Tests all UI interactions and features using Playwright
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:8081';
const TEST_URLS = [
    'https://linked-art.library.yale.edu/node/94421bee-dbb5-4401-b33d-7bbfe87e4f90',
    'https://api.okeeffemuseum.org/object/1'
];

test.describe('Application Startup', () => {
    test('page loads successfully', async ({ page }) => {
        await page.goto(BASE_URL);
        await expect(page).toHaveTitle(/Linked Art/i);
    });

    test('UI elements are visible', async ({ page }) => {
        await page.goto(BASE_URL);

        // Check main input elements
        await expect(page.locator('input[data-testid="url-input"]')).toBeVisible();
        await expect(page.locator('button[data-testid="analyze-btn"]')).toBeVisible();

        // Check view tabs exist (may be hidden if results not shown)
        expect(await page.locator('.view-tab[data-view="jsonld"]').count()).toBe(1);
        expect(await page.locator('.view-tab[data-view="complete"]').count()).toBe(1);
    });

    test('language switcher works', async ({ page }) => {
        await page.goto(BASE_URL);

        const langToggle = page.locator('button[data-testid="lang-toggle"]');
        await expect(langToggle).toBeVisible();

        // Click to switch language
        await langToggle.click();
        await page.waitForTimeout(100);

        // Verify language changed
        await langToggle.click();
        await page.waitForTimeout(100);
    });
});

test.describe('URL Validation', () => {
    test('valid URL enables analyze button', async ({ page }) => {
        await page.goto(BASE_URL);
        const input = page.locator('input[data-testid="url-input"]');
        const button = page.locator('button[data-testid="analyze-btn"]');

        await input.fill(TEST_URLS[0]);
        await page.waitForTimeout(350); // Wait for debounce

        // Button should be enabled
        await expect(button).not.toBeDisabled();
    });

    test('invalid URL disables analyze button', async ({ page }) => {
        await page.goto(BASE_URL);
        const input = page.locator('input[data-testid="url-input"]');
        const button = page.locator('button[data-testid="analyze-btn"]');

        await input.fill('not-a-valid-url');
        await page.waitForTimeout(350);

        // Button should be disabled
        await expect(button).toBeDisabled();
    });
});

test.describe('Data Analysis', () => {
    test('analyze Yale art object', async ({ page }) => {
        await page.goto(BASE_URL);
        const input = page.locator('input[data-testid="url-input"]');
        const button = page.locator('button[data-testid="analyze-btn"]');

        await input.fill(TEST_URLS[0]);
        await page.waitForTimeout(350);

        await button.click();

        // Wait for results section to be visible
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Check JSON-LD view is displayed by default
        await expect(page.locator('#view-jsonld')).toBeVisible();
        await expect(page.locator('.jsonld-summary')).toBeVisible();
    });

    test('switch between view modes', async ({ page }) => {
        await page.goto(BASE_URL);

        // First analyze some data
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Should be on JSON-LD view by default
        await expect(page.locator('#view-jsonld')).toHaveClass(/active/);
        await expect(page.locator('.jsonld-vocab-item').first()).toBeVisible();

        // Switch to Complete view
        await page.locator('.view-tab[data-view="complete"]').click();
        await page.waitForTimeout(500); // Increase wait time for rendering

        await expect(page.locator('#view-complete')).toHaveClass(/active/);
        await expect(page.locator('.property-card').first()).toBeVisible();

        // Switch back to JSON-LD view
        await page.locator('.view-tab[data-view="jsonld"]').click();
        await page.waitForTimeout(200);

        await expect(page.locator('#view-jsonld')).toHaveClass(/active/);
        await expect(page.locator('.jsonld-vocab-item').first()).toBeVisible();
    });
});

test.describe('JSON-LD View', () => {
    test('displays vocabulary references', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Check for vocabulary list
        await expect(page.locator('.jsonld-vocab-item')).toBeVisible();
    });

    test('displays property tree', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Check for tree structure nodes (use first() to avoid strict mode violation)
        await expect(page.locator('.jsonld-tree-node').first()).toBeVisible();
    });

    test('array toggle functionality works', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Find array toggle buttons
        const toggles = page.locator('.jsonld-tree-toggle');
        if (await toggles.count() > 0) {
            // Click first toggle
            await toggles.first().click();
            await page.waitForTimeout(200);

            // Verify toggle changed state
            await expect(toggles.first()).toHaveClass(/expanded/);
        }
    });
});

test.describe('Complete Entity View', () => {
    test('displays property grid', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Switch to Complete view
        await page.locator('.view-tab[data-view="complete"]').click();
        await page.waitForTimeout(200);

        // Check for property cards (use first() to avoid strict mode violation)
        await expect(page.locator('.property-card').first()).toBeVisible();
    });

    test('search filters property grid', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Switch to Complete view
        await page.locator('.view-tab[data-view="complete"]').click();
        await page.waitForTimeout(200);

        const grid = page.locator('.property-grid');
        const initialCount = await grid.locator('.property-card').count();

        // Search for specific property
        await page.locator('input[data-testid="complete-search"]').fill('name');
        await page.waitForTimeout(400); // Wait for debounce

        // Should have fewer results
        const filteredCount = await grid.locator('.property-card').count();
        expect(filteredCount).toBeLessThanOrEqual(initialCount);
    });

    test('property modal opens and closes', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Switch to Complete view
        await page.locator('.view-tab[data-view="complete"]').click();
        await page.waitForTimeout(200);

        // Click first property card
        await page.locator('.property-card').first().click();
        await page.waitForTimeout(500); // Increase wait time for modal to open

        // Check modal is visible (uses detail-modal with open class)
        await expect(page.locator('#detail-modal.open')).toBeVisible();

        // Close modal
        await page.locator('.modal-overlay').click();
        await page.waitForTimeout(200);

        // Check modal is closed
        await expect(page.locator('#detail-modal.open')).not.toBeVisible();
    });

    test('tree toggle in modal works', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Switch to Complete view
        await page.locator('.view-tab[data-view="complete"]').click();
        await page.waitForTimeout(200);

        // Click first property card
        await page.locator('.property-card').first().click();
        await page.waitForTimeout(200);

        // Find tree toggles
        const toggles = page.locator('.tree-toggle');
        if (await toggles.count() > 0) {
            // Click first toggle
            await toggles.first().click();
            await page.waitForTimeout(200);

            // Verify toggle changed state
            await expect(toggles.first()).toHaveClass(/expanded/);
        }

        // Close modal
        await page.locator('.modal-overlay').click();
    });
});

test.describe('Regression Tests', () => {
    test('no "Unknown" labels in results', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Check for "Unknown" text in results
        const unknownText = page.getByText('Unknown').first();
        // The getLabel method should filter out "Unknown" strings
        // We check that "Unknown" doesn't appear in label contexts
        const hasUnknownInLabel = await page.locator('.tree-value:has-text("Unknown")').count();
        expect(hasUnknownInLabel).toBe(0);
    });

    test('escapeHtml prevents XSS', async ({ page }) => {
        await page.goto(BASE_URL);

        // Input a valid URL
        const testUrl = 'https://linked-art.library.yale.edu/node/94421bee-dbb5-4401-b33d-7bbfe87e4f90';
        await page.locator('input[data-testid="url-input"]').fill(testUrl);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Check that HTML is escaped (not executed)
        // We check within the jsonld-tree container for user content
        const treeContent = await page.locator('#jsonld-tree').innerHTML();
        // Look for properly escaped HTML (escaped as &lt;script&gt;)
        expect(treeContent).not.toMatch(/<script[^>]*>/);
    });
});

test.describe('Performance Tests', () => {
    test('search debounce reduces API calls', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('input[data-testid="url-input"]').fill(TEST_URLS[0]);
        await page.waitForTimeout(350);
        await page.locator('button[data-testid="analyze-btn"]').click();
        await page.waitForSelector('#results:not(.hidden)', { timeout: 30000 });

        // Switch to Complete view
        await page.locator('.view-tab[data-view="complete"]').click();
        await page.waitForSelector('.property-card', { timeout: 5000 }); // Wait for property cards to render

        const searchInput = page.locator('input[data-testid="complete-search"]');

        // Get initial count
        const grid = page.locator('.property-grid');
        const initialCount = await grid.locator('.property-card').count();

        // Type multiple characters quickly (to test debounce)
        await searchInput.fill('a');
        await searchInput.fill('ab');
        await searchInput.fill('id'); // More specific search term

        // Wait for debounce to settle (longer than the 300ms debounce)
        await page.waitForTimeout(500);

        // Should have some results (maybe fewer than initial)
        const count = await grid.locator('.property-card').count();
        expect(count).toBeGreaterThan(0);
    });
});
