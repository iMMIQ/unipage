# UniPage Optimization Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Optimize the UniPage AI tools navigation portal by fixing bugs, improving performance, adding testing, and enhancing user experience.

**Architecture:** Vanilla JavaScript SPA with plugin-based configuration, glassmorphism UI design, zero-build static deployment.

**Tech Stack:** Vanilla JavaScript (ES6+), CSS Grid/Flexbox, CSS Custom Properties, JSON configuration.

---

## Task 1: Fix DOM Duplication Bug in createToolCard

**Priority:** Critical - Bug Fix
**Files:**
- Modify: `js/app.js:244-246`

**Step 1: Read the current implementation**

The bug is on line 245 where `card.appendChild(info)` duplicates the info element that was already added to header.

**Step 2: Remove the duplicate appendChild**

```javascript
// In createToolCard function, line 244-246
// Change from:
card.appendChild(header);
card.appendChild(info);  // ← REMOVE THIS LINE (duplicate)
card.appendChild(tags);

// To:
card.appendChild(header);
card.appendChild(tags);
```

**Step 3: Test the fix**

Open `index.html` in browser and verify:
- Tool cards render correctly
- No duplicate info sections appear
- Console shows no errors

**Step 4: Commit**

```bash
git add js/app.js
git commit -m "fix: remove duplicate info element in tool cards"
```

---

## Task 2: Add JSDoc Documentation

**Priority:** High - Code Quality
**Files:**
- Modify: `js/app.js`

**Step 1: Add JSDoc to init function**

```javascript
/**
 * Initialize the application by loading configurations and rendering UI
 * @async
 * @returns {Promise<void>}
 * @throws {Error} When configuration files fail to load
 */
async function init() {
```

**Step 2: Add JSDoc to fetchConfig**

```javascript
/**
 * Fetch and parse a JSON configuration file
 * @async
 * @param {string} path - Path to the configuration file
 * @returns {Promise<Array|Object>} Parsed configuration data
 * @throws {Error} When fetch fails or response is not OK
 */
async function fetchConfig(path) {
```

**Step 3: Add JSDoc to renderTools**

```javascript
/**
 * Render tools grid with optional filtering
 * @param {string} [searchQuery=''] - Optional search query to filter results
 * @returns {void}
 */
function renderTools(searchQuery = '') {
```

**Step 4: Add JSDoc to createToolCard**

```javascript
/**
 * Create a tool card element from plugin data
 * @param {Object} plugin - Plugin configuration object
 * @param {string} plugin.id - Unique plugin identifier
 * @param {string} plugin.name - Plugin display name
 * @param {string} plugin.url - Plugin URL
 * @param {string} [plugin.icon] - Plugin icon (emoji)
 * @param {string} [plugin.description] - Plugin description
 * @param {string[]} [plugin.tags] - Plugin tags
 * @returns {HTMLAnchorElement} Configured tool card element
 */
function createToolCard(plugin) {
```

**Step 5: Add JSDoc to getIcon**

```javascript
/**
 * Get SVG icon markup by key
 * @param {string} key - Icon key to retrieve
 * @returns {string} SVG markup string
 */
function getIcon(key) {
```

**Step 6: Commit**

```bash
git add js/app.js
git commit -m "docs: add JSDoc documentation to core functions"
```

---

## Task 3: Add Configuration Schema Validation

**Priority:** High - Data Integrity
**Files:**
- Create: `js/validation.js`
- Modify: `js/app.js:33-37`

**Step 1: Create validation module**

Create file: `js/validation.js`

```javascript
/**
 * Configuration schema validation
 */

/**
 * Validate plugin object structure
 * @param {Object} plugin - Plugin to validate
 * @returns {{valid: boolean, errors: string[]}}
 */
function validatePlugin(plugin) {
    const errors = [];

    if (!plugin.id || typeof plugin.id !== 'string') {
        errors.push('Plugin must have a valid id string');
    }

    if (!plugin.name || typeof plugin.name !== 'string') {
        errors.push('Plugin must have a valid name string');
    }

    if (!plugin.url || typeof plugin.url !== 'string') {
        errors.push('Plugin must have a valid url string');
    }

    try {
        new URL(plugin.url);
    } catch {
        errors.push(`Plugin URL "${plugin.url}" is not a valid URL`);
    }

    if (!plugin.categoryId || typeof plugin.categoryId !== 'string') {
        errors.push('Plugin must have a valid categoryId string');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate category object structure
 * @param {Object} category - Category to validate
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateCategory(category) {
    const errors = [];

    if (!category.id || typeof category.id !== 'string') {
        errors.push('Category must have a valid id string');
    }

    if (!category.name || typeof category.name !== 'string') {
        errors.push('Category must have a valid name string');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate plugins configuration
 * @param {Object} data - Configuration data with plugins array
 * @returns {{valid: boolean, errors: string[]}}
 */
function validatePluginsConfig(data) {
    const errors = [];

    if (!data.plugins || !Array.isArray(data.plugins)) {
        errors.push('Configuration must have a plugins array');
        return { valid: false, errors };
    }

    data.plugins.forEach((plugin, index) => {
        const result = validatePlugin(plugin);
        if (!result.valid) {
            errors.push(`Plugin at index ${index}: ${result.errors.join(', ')}`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate categories configuration
 * @param {Object} data - Configuration data with categories array
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateCategoriesConfig(data) {
    const errors = [];

    if (!data.categories || !Array.isArray(data.categories)) {
        errors.push('Configuration must have a categories array');
        return { valid: false, errors };
    }

    data.categories.forEach((category, index) => {
        const result = validateCategory(category);
        if (!result.valid) {
            errors.push(`Category at index ${index}: ${result.errors.join(', ')}`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
}
```

**Step 2: Update app.js to use validation**

Modify `js/app.js` after the fetchConfig function:

```javascript
// Add after fetchConfig function (around line 60)
async function fetchConfig(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
    }
    const data = await response.json();
    return data.categories || data.plugins || data;
}

// Add validation wrapper
async function fetchAndValidateConfig(path, validator) {
    const data = await fetchConfig(path);
    const validation = validator(data);

    if (!validation.valid) {
        console.error('Configuration validation failed:', validation.errors);
        throw new Error(`Invalid configuration: ${validation.errors.join('; ')}`);
    }

    return data.categories || data.plugins || data;
}
```

**Step 3: Update init function to use validation**

Modify the init function in `js/app.js`:

```javascript
async function init() {
    try {
        // Load configurations with validation
        [categories, plugins] = await Promise.all([
            fetchAndValidateConfig('config/categories.json', validateCategoriesConfig),
            fetchAndValidateConfig('config/plugins.json', validatePluginsConfig)
        ]);

        // Rest of init remains the same...
        renderCategoryNav();
        renderTools();
        setupEventListeners();

    } catch (error) {
        console.error('Failed to initialize:', error);
        showError('Failed to load configuration. Please check your connection.');
    }
}
```

**Step 4: Add script tag to index.html**

Add to `index.html` before app.js:

```html
<script type="module" src="js/validation.js"></script>
```

**Step 5: Test validation**

Open browser console and verify:
- Valid configurations load correctly
- Invalid configurations show error messages
- Errors are logged to console

**Step 6: Commit**

```bash
git add js/validation.js js/app.js index.html
git commit -m "feat: add configuration schema validation"
```

---

## Task 4: Improve Search Performance with Debounce Utility

**Priority:** Medium - Performance
**Files:**
- Modify: `js/app.js:272-279`

**Step 1: Create debounce utility function**

Add to `js/app.js` after icons object:

```javascript
/**
 * Create a debounced function that delays invoking func until after wait milliseconds
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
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
```

**Step 2: Update search event listener**

Replace the search input event listener:

```javascript
// Setup event listeners
function setupEventListeners() {
    // Category navigation - existing code...

    // Search input with debounce - REPLACED
    const debouncedSearch = debounce((query) => {
        renderTools(query);
    }, 300);

    document.getElementById('search-input').addEventListener('input', (e) => {
        debouncedSearch(e.target.value);
    });
}
```

**Step 3: Test search performance**

- Type quickly in search box
- Verify rendering only happens after 300ms of no typing
- No lag during typing

**Step 4: Commit**

```bash
git add js/app.js
git commit -m "perf: add debounce utility for search input"
```

---

## Task 5: Add Loading States

**Priority:** Medium - UX Improvement
**Files:**
- Create: `css/loading.css`
- Modify: `js/app.js`
- Modify: `index.html`

**Step 1: Create loading CSS**

Create file: `css/loading.css`

```css
/* Loading skeleton animation */
.skeleton {
    background: linear-gradient(
        90deg,
        var(--glass-bg) 25%,
        rgba(37, 99, 235, 0.1) 50%,
        var(--glass-bg) 75%
    );
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}

.skeleton-card {
    padding: var(--spacing-lg);
    background: var(--glass-bg);
    border: var(--glass-border);
    border-radius: var(--radius-lg);
    height: 180px;
}

.skeleton-card .skeleton-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-md);
    margin-bottom: var(--spacing-md);
}

.skeleton-card .skeleton-title {
    height: 1.5rem;
    width: 70%;
    border-radius: var(--radius-sm);
    margin-bottom: var(--spacing-sm);
}

.skeleton-card .skeleton-text {
    height: 1rem;
    width: 100%;
    border-radius: var(--radius-sm);
}

.skeleton-card .skeleton-text:last-child {
    width: 60%;
}

.loading-spinner {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-sm);
}

.spinner {
    width: 20px;
    height: 20px;
    border: 2px solid var(--color-primary);
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}
```

**Step 2: Add CSS to index.html**

Add to `index.html` in head section:

```html
<link rel="stylesheet" href="css/loading.css">
```

**Step 3: Update init function to show loading state**

Modify `js/app.js` init function:

```javascript
async function init() {
    try {
        // Show initial loading state
        showLoadingState();

        // Load configurations with validation
        [categories, plugins] = await Promise.all([
            fetchAndValidateConfig('config/categories.json', validateCategoriesConfig),
            fetchAndValidateConfig('config/plugins.json', validatePluginsConfig)
        ]);

        // Render UI
        renderCategoryNav();
        renderTools();

        // Setup event listeners
        setupEventListeners();

    } catch (error) {
        console.error('Failed to initialize:', error);
        showError('Failed to load configuration. Please check your connection.');
    }
}

/**
 * Show skeleton loading state
 */
function showLoadingState() {
    const app = document.getElementById('app');
    app.innerHTML = '';

    const grid = document.createElement('div');
    grid.className = 'tools-grid';

    // Create 6 skeleton cards
    for (let i = 0; i < 6; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-card skeleton';
        skeleton.innerHTML = `
            <div class="skeleton-icon skeleton"></div>
            <div class="skeleton-title skeleton"></div>
            <div class="skeleton-text skeleton"></div>
            <div class="skeleton-text skeleton"></div>
        `;
        grid.appendChild(skeleton);
    }

    app.appendChild(grid);
}
```

**Step 4: Update renderTools for search loading**

Modify renderTools in `js/app.js`:

```javascript
// Render tools grid with loading state
function renderTools(searchQuery = '') {
    // Show loading during render
    const app = document.getElementById('app');

    // For search, use requestAnimationFrame to avoid blocking
    requestAnimationFrame(() => {
        app.innerHTML = '';

        // Filter plugins
        let filteredPlugins = plugins;

        // Filter by category
        if (currentCategory !== 'all') {
            filteredPlugins = filteredPlugins.filter(p => p.categoryId === currentCategory);
        }

        // Filter by search query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filteredPlugins = filteredPlugins.filter(p =>
                p.name.toLowerCase().includes(query) ||
                (p.nameEn && p.nameEn.toLowerCase().includes(query)) ||
                (p.description && p.description.toLowerCase().includes(query)) ||
                (p.descriptionEn && p.descriptionEn.toLowerCase().includes(query)) ||
                (p.tags && p.tags.some(tag => tag.toLowerCase().includes(query)))
            );
        }

        // Group by category if viewing all
        if (currentCategory === 'all' && !searchQuery) {
            renderByCategory(app, filteredPlugins);
        } else {
            renderGrid(app, filteredPlugins);
        }
    });
}
```

**Step 5: Test loading states**

- Refresh page - see skeleton cards
- Search - see smooth transitions
- Category switch - instant render

**Step 6: Commit**

```bash
git add css/loading.css js/app.js index.html
git commit -m "feat: add loading states with skeleton screens"
```

---

## Task 6: Add Unit Tests with Vitest

**Priority:** High - Testing
**Files:**
- Create: `vitest.config.js`
- Create: `tests/app.test.js`
- Create: `tests/setup.js`
- Modify: `package.json`

**Step 1: Initialize package.json if needed**

Check if package.json exists:

```bash
cat package.json
```

If not exists, create:

```bash
npm init -y
```

**Step 2: Install Vitest**

```bash
npm install -D vitest jsdom
```

**Step 3: Create vitest config**

Create file: `vitest.config.js`

```javascript
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./tests/setup.js'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            exclude: [
                'node_modules/',
                'tests/',
                'dist/'
            ]
        }
    }
});
```

**Step 4: Create test setup**

Create file: `tests/setup.js`

```javascript
import { vi } from 'vitest';

// Mock fetch globally
global.fetch = vi.fn();

// Mock DOM environment
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});
```

**Step 5: Create tests for validation module**

Create file: `tests/validation.test.js`

```javascript
import { describe, it, expect } from 'vitest';
import { validatePlugin, validateCategory, validatePluginsConfig, validateCategoriesConfig } from '../js/validation.js';

describe('validatePlugin', () => {
    it('should validate a valid plugin', () => {
        const plugin = {
            id: 'test-tool',
            name: 'Test Tool',
            url: 'https://example.com',
            categoryId: 'chat',
            icon: '🔧',
            description: 'A test tool',
            tags: ['test']
        };

        const result = validatePlugin(plugin);
        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    it('should reject plugin without id', () => {
        const plugin = {
            name: 'Test Tool',
            url: 'https://example.com',
            categoryId: 'chat'
        };

        const result = validatePlugin(plugin);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Plugin must have a valid id string');
    });

    it('should reject plugin with invalid URL', () => {
        const plugin = {
            id: 'test-tool',
            name: 'Test Tool',
            url: 'not-a-url',
            categoryId: 'chat'
        };

        const result = validatePlugin(plugin);
        expect(result.valid).toBe(false);
        expect(result.errors.some(e => e.includes('not a valid URL'))).toBe(true);
    });

    it('should reject plugin without categoryId', () => {
        const plugin = {
            id: 'test-tool',
            name: 'Test Tool',
            url: 'https://example.com'
        };

        const result = validatePlugin(plugin);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Plugin must have a valid categoryId string');
    });
});

describe('validateCategory', () => {
    it('should validate a valid category', () => {
        const category = {
            id: 'chat',
            name: '对话工具',
            nameEn: 'Chat Tools',
            icon: '💬'
        };

        const result = validateCategory(category);
        expect(result.valid).toBe(true);
    });

    it('should reject category without id', () => {
        const category = {
            name: '对话工具'
        };

        const result = validateCategory(category);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Category must have a valid id string');
    });

    it('should reject category without name', () => {
        const category = {
            id: 'chat'
        };

        const result = validateCategory(category);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Category must have a valid name string');
    });
});

describe('validatePluginsConfig', () => {
    it('should validate valid plugins config', () => {
        const config = {
            plugins: [
                {
                    id: 'test1',
                    name: 'Test 1',
                    url: 'https://example1.com',
                    categoryId: 'chat'
                },
                {
                    id: 'test2',
                    name: 'Test 2',
                    url: 'https://example2.com',
                    categoryId: 'code'
                }
            ]
        };

        const result = validatePluginsConfig(config);
        expect(result.valid).toBe(true);
    });

    it('should reject config without plugins array', () => {
        const config = {};

        const result = validatePluginsConfig(config);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Configuration must have a plugins array');
    });
});

describe('validateCategoriesConfig', () => {
    it('should validate valid categories config', () => {
        const config = {
            categories: [
                { id: 'chat', name: '对话工具' },
                { id: 'code', name: '代码助手' }
            ]
        };

        const result = validateCategoriesConfig(config);
        expect(result.valid).toBe(true);
    });
});
```

**Step 6: Create tests for utility functions**

Create file: `tests/utils.test.js`

```javascript
import { describe, it, expect } from 'vitest';
import { getIcon, debounce } from '../js/app.js';

describe('getIcon', () => {
    it('should return correct icon for known key', () => {
        const icon = getIcon('chat');
        expect(icon).toContain('svg');
        expect(icon).toContain('viewBox');
    });

    it('should return default icon for unknown key', () => {
        const icon = getIcon('unknown-key');
        expect(icon).toContain('svg');
        expect(icon).toContain('circle'); // default icon has circle
    });

    it('should return default icon when no key provided', () => {
        const icon = getIcon();
        expect(icon).toContain('svg');
    });
});

describe('debounce', () => {
    vi.useFakeTimers();

    it('should delay function execution', () => {
        const fn = vi.fn();
        const debouncedFn = debounce(fn, 300);

        debouncedFn();

        expect(fn).not.toHaveBeenCalled();

        vi.advanceTimersByTime(300);

        expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should cancel previous pending calls', () => {
        const fn = vi.fn();
        const debouncedFn = debounce(fn, 300);

        debouncedFn();
        debouncedFn();
        debouncedFn();

        vi.advanceTimersByTime(300);

        expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should pass arguments to debounced function', () => {
        const fn = vi.fn();
        const debouncedFn = debounce(fn, 100);

        debouncedFn('arg1', 'arg2');

        vi.advanceTimersByTime(100);

        expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
    });
});
```

**Step 7: Update package.json with test scripts**

```json
{
  "name": "unipage",
  "version": "1.0.0",
  "description": "AI Tools Navigation Portal",
  "type": "module",
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage"
  },
  "devDependencies": {
    "vitest": "^2.0.0",
    "jsdom": "^24.0.0",
    "@vitest/ui": "^2.0.0",
    "@vitest/coverage-v8": "^2.0.0"
  }
}
```

**Step 8: Run tests**

```bash
npm test
```

Expected: All tests pass

**Step 9: Run coverage**

```bash
npm run test:coverage
```

**Step 10: Commit**

```bash
git add vitest.config.js tests/ package.json package-lock.json
git commit -m "test: add unit test suite with Vitest"
```

---

## Task 7: Add E2E Tests with Playwright

**Priority:** Medium - Testing
**Files:**
- Create: `tests/e2e/-navigation.spec.ts`
- Create: `playwright.config.ts`

**Step 1: Install Playwright**

```bash
npm install -D @playwright/test
```

**Step 2: Create Playwright config**

Create file: `playwright.config.ts`

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',
    use: {
        baseURL: 'http://localhost:8080',
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
        },
        {
            name: 'Mobile Chrome',
            use: { ...devices['Pixel 5'] },
        },
    ],
    webServer: {
        command: 'npx serve -l 8080',
        url: 'http://localhost:8080',
        reuseExistingServer: !process.env.CI,
    },
});
```

**Step 3: Create E2E tests**

Create file: `tests/e2e/navigation.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
    test('should load homepage', async ({ page }) => {
        await page.goto('/');

        await expect(page.locator('.hero-title')).toBeVisible();
        await expect(page.locator('#search-input')).toBeVisible();
        await expect(page.locator('#category-nav')).toBeVisible();
    });

    test('should filter by category', async ({ page }) => {
        await page.goto('/');

        await page.locator('.category-btn[data-category-id="chat"]').click();

        await expect(page.locator('.category-btn[data-category-id="chat"]')).toHaveClass(/active/);

        const toolCards = page.locator('.tool-card');
        const count = await toolCards.count();

        expect(count).toBeGreaterThan(0);
    });

    test('should search tools', async ({ page }) => {
        await page.goto('/');

        await page.locator('#search-input').fill('chat');

        await page.waitForTimeout(400); // Wait for debounce

        const toolCards = page.locator('.tool-card');
        const count = await toolCards.count();

        for (let i = 0; i < count; i++) {
            const card = toolCards.nth(i);
            const text = await card.textContent();
            expect(text?.toLowerCase()).toContain('chat');
        }
    });

    test('should navigate to tool URL', async ({ page }) => {
        await page.goto('/');

        const firstCard = page.locator('.tool-card').first();
        await firstCard.click();

        // Verify new tab is opened
        const pages = page.context().pages();
        expect(pages.length).toBe(2);
        expect(pages[1].url()).toBeTruthy();
    });
});

test.describe('Accessibility', () => {
    test('should be keyboard navigable', async ({ page }) => {
        await page.goto('/');

        await page.keyboard.press('Tab');

        const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
        expect(['BUTTON', 'A', 'INPUT']).toContain(focusedElement);
    });

    test('should have visible focus states', async ({ page }) => {
        await page.goto('/');

        const button = page.locator('.category-btn').first();
        await button.focus();

        await expect(button).toHaveCSS('outline-color', 'rgb(37, 99, 235)');
    });
});

test.describe('Responsive Design', () => {
    test('should work on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto('/');

        await expect(page.locator('.hero-title')).toBeVisible();
        await expect(page.locator('.tool-card').first()).toBeVisible();
    });

    test('should work on tablet', async ({ page }) => {
        await page.setViewportSize({ width: 768, height: 1024 });
        await page.goto('/');

        await expect(page.locator('.tools-grid')).toBeVisible();
    });
});
```

**Step 4: Update package.json**

```json
"scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug"
}
```

**Step 5: Install Playwright browsers**

```bash
npx playwright install
```

**Step 6: Run E2E tests**

```bash
npm run test:e2e
```

**Step 7: Commit**

```bash
git add playwright.config.ts tests/e2e/ package.json
git commit -m "test: add E2E test suite with Playwright"
```

---

## Task 8: Add Content Security Policy

**Priority:** Medium - Security
**Files:**
- Modify: `index.html`

**Step 1: Add CSP meta tag**

Add to `index.html` head section:

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https:;">
```

**Step 2: Add referrer policy**

```html
<meta name="referrer" content="strict-origin-when-cross-origin">
```

**Step 3: Test CSP opens correctly**

Open in browser and verify:
- Page loads correctly
- External fonts load
- No CSP errors in console

**Step 4: Commit**

```bash
git add index.html
git commit -m "security: add Content Security Policy and referrer policy"
```

---

## Task 9: Implement Service Worker for Offline Support

**Priority:** Low - Enhancement
**Files:**
- Create: `js/service-worker.js`
- Modify: `index.html`

**Step 1: Create service worker**

Create file: `js/service-worker.js`

```javascript
const CACHE_NAME = 'unipage-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/js/validation.js',
    '/config/categories.json',
    '/config/plugins.json'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(urlsToCache))
    );
    self.skipWaiting();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Cache hit - return response
                if (response) {
                    return response;
                }

                // Clone the request
                const fetchRequest = event.request.clone();

                return fetch(fetchRequest).then((response) => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone the response
                    const responseToCache = response.clone();

                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                });
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME];

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});
```

**Step 2: Add service worker registration to index.html**

Add before closing body tag:

```html
<script>
    // Service Worker registration
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/js/service-worker.js')
                .then((registration) => {
                    console.log('ServiceWorker registration successful:', registration.scope);
                })
                .catch((error) => {
                    console.log('ServiceWorker registration failed:', error);
                });
        });
    }
</script>
```

**Step 3: Test offline functionality**

- Open page in browser
- Verify service worker registered in console
- Go offline (DevTools > Network > Offline)
- Refresh page - should still load
- Navigate between categories - should work

**Step 4: Commit**

```bash
git add js/service-worker.js index.html
git commit -m "feat: add service worker for offline support"
```

---

## Task 10: Add Analytics Integration

**Priority:** Low - Analytics
**Files:**
- Create: `js/analytics.js`
- Modify: `index.html`

**Step 1: Create analytics module**

Create file: `js/analytics.js`

```javascript
/**
 * Simple analytics for tracking user interactions
 */

const Analytics = {
    /**
     * Track a page view
     * @param {string} page - Page identifier
     */
    trackPageView(page) {
        this.trackEvent('pageview', { page });
    },

    /**
     * Track a tool click
     * @param {string} toolId - Tool identifier
     * @param {string} toolName - Tool name
     */
    trackToolClick(toolId, toolName) {
        this.trackEvent('tool_click', { toolId, toolName });
    },

    /**
     * Track a search
     * @param {string} query - Search query
     * @param {number} results - Number of results
     */
    trackSearch(query, results) {
        this.trackEvent('search', { query, results });
    },

    /**
     * Track a category filter
     * @param {string} categoryId - Category identifier
     */
    trackCategoryFilter(categoryId) {
        this.trackEvent('category_filter', { categoryId });
    },

    /**
     * Track an event
     * @param {string} eventName - Name of the event
     * @param {Object} properties - Event properties
     */
    trackEvent(eventName, properties = {}) {
        const event = {
            event: eventName,
            properties: {
                ...properties,
                timestamp: new Date().toISOString(),
                url: window.location.href,
                userAgent: navigator.userAgent
            }
        };

        // Log to console in development
        if (import.meta.env?.DEV) {
            console.log('[Analytics]', event);
            return;
        }

        // Send to analytics endpoint (placeholder)
        // In production, replace with actual analytics service
        this.sendEvent(event);
    },

    /**
     * Send event to analytics endpoint
     * @param {Object} event - Event object
     */
    sendEvent(event) {
        // Placeholder: send to your analytics service
        // Example: fetch('/api/analytics', { method: 'POST', body: JSON.stringify(event) });

        // For now, store in localStorage for demonstration
        const events = JSON.parse(localStorage.getItem('analytics_events') || '[]');
        events.push(event);

        // Keep only last 100 events
        if (events.length > 100) {
            events.splice(0, events.length - 100);
        }

        localStorage.setItem('analytics_events', JSON.stringify(events));
    },

    /**
     * Get analytics data
     * @returns {Array} Stored events
     */
    getEvents() {
        return JSON.parse(localStorage.getItem('analytics_events') || '[]');
    }
};

// Export for use in app.js
window.Analytics = Analytics;
```

**Step 2: Add analytics script to index.html**

Add before app.js:

```html
<script src="js/analytics.js"></script>
```

**Step 3: Integrate analytics in app.js**

Add to `js/app.js`:

```javascript
// Track page view on init
async function init() {
    try {
        Analytics.trackPageView('home');

        // ... rest of init code
    } catch (error) {
        console.error('Failed to initialize:', error);
        showError('Failed to load configuration. Please check your connection.');
    }
}

// Track category filter
document.getElementById('category-nav').addEventListener('click', (e) => {
    const btn = e.target.closest('.category-btn');
    if (!btn) return;

    // ... existing code ...

    Analytics.trackCategoryFilter(currentCategory);
});

// Track search
const debouncedSearch = debounce((query) => {
    renderTools(query);

    // Track search after results are rendered
    setTimeout(() => {
        const resultCount = document.querySelectorAll('.tool-card').length;
        Analytics.trackSearch(query, resultCount);
    }, 100);
}, 300);

// Track tool clicks - add to createToolCard function
function createToolCard(plugin) {
    const card = document.createElement('a');
    card.href = plugin.url;
    card.className = 'tool-card';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    // Add click tracking
    card.addEventListener('click', () => {
        Analytics.trackToolClick(plugin.id, plugin.name);
    });

    // ... rest of function ...
}
```

**Step 4: Test analytics**

- Open page and check console for analytics logs
- Click on category - verify event logged
- Search - verify event logged
- Click tool card - verify event logged

**Step 5: Commit**

```bash
git add js/analytics.js js/app.js index.html
git commit -m "feat: add analytics tracking"
```

---

## Task 11: Add Favorites Feature (LocalStorage)

**Priority:** Low - Feature Enhancement
**Files:**
- Create: `js/favorites.js`
- Modify: `js/app.js`
- Modify: `css/styles.css`
- Modify: `index.html`

**Step 1: Create favorites module**

Create file: `js/favorites.js`

```javascript
/**
 * Favorites management using localStorage
 */

const Favorites = {
    STORAGE_KEY: 'unipage_favorites',

    /**
     * Get all favorite tool IDs
     * @returns {Set<string>} Set of favorite tool IDs
     */
    getAll() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        return new Set(stored ? JSON.parse(stored) : []);
    },

    /**
     * Check if a tool is favorited
     * @param {string} toolId - Tool identifier
     * @returns {boolean} True if favorited
     */
    has(toolId) {
        return this.getAll().has(toolId);
    },

    /**
     * Add a tool to favorites
     * @param {string} toolId - Tool identifier
     */
    add(toolId) {
        const favorites = this.getAll();
        favorites.add(toolId);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify([...favorites]));
        this.dispatchChange();
    },

    /**
     * Remove a tool from favorites
     * @param {string} toolId - Tool identifier
     */
    remove(toolId) {
        const favorites = this.getAll();
        favorites.delete(toolId);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify([...favorites]));
        this.dispatchChange();
    },

    /**
     * Toggle favorite status
     * @param {string} toolId - Tool identifier
     */
    toggle(toolId) {
        if (this.has(toolId)) {
            this.remove(toolId);
            return false;
        } else {
            this.add(toolId);
            return true;
        }
    },

    /**
     * Dispatch custom event when favorites change
     */
    dispatchChange() {
        window.dispatchEvent(new CustomEvent('favorites-changed', {
            detail: { favorites: this.getAll() }
        }));
    },

    /**
     * Listen for favorites changes
     * @param {Function} callback - Callback function
     */
    onChange(callback) {
        window.addEventListener('favorites-changed', (e) => {
            callback(e.detail.favorites);
        });
    }
};

window.Favorites = Favorites;
```

**Step 2: Add favorites CSS**

Add to `css/styles.css`:

```css
/* Favorites button */
.favorites-toggle {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--glass-bg);
    backdrop-filter: var(--glass-blur);
    border: var(--glass-border);
    border-radius: var(--radius-full);
    cursor: pointer;
    transition: all var(--transition-base);
}

.favorites-toggle:hover {
    background: var(--glass-bg-hover);
    border-color: var(--color-cta);
}

.favorites-toggle.active {
    background: var(--color-cta);
    color: white;
    border-color: var(--color-cta);
}

.favorites-toggle svg {
    width: 18px;
    height: 18px;
}

.favorites-count {
    font-size: 0.875rem;
    font-weight: 500;
}

/* Favorite button on card */
.card-favorite-btn {
    position: absolute;
    top: var(--spacing-md);
    right: var(--spacing-md);
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--glass-bg);
    border: var(--glass-border);
    border-radius: var(--radius-full);
    cursor: pointer;
    transition: all var(--transition-base);
    z-index: 1;
}

.card-favorite-btn:hover {
    background: white;
    border-color: var(--color-cta);
}

.card-favorite-btn.active {
    background: var(--color-cta);
    border-color: var(--color-cta);
}

.card-favorite-btn.active svg {
    fill: white;
    color: white;
}

.card-favorite-btn svg {
    width: 16px;
    height: 16px;
    color: var(--color-text-muted);
    transition: all var(--transition-base);
}
```

**Step 3: Add favorites to header**

Modify `index.html` header-actions:

```html
<div class="header-actions">
    <button id="favorites-toggle" class="favorites-toggle" aria-label="Toggle favorites view">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <span class="favorites-count">0</span>
    </button>
    <a href="https://github.com" class="btn-github" aria-label="View on GitHub">
        <!-- existing github icon -->
    </a>
</div>
```

**Step 4: Update app.js for favorites**

Add to `js/app.js`:

```javascript
// Add after imports
let showFavoritesOnly = false;

// Update renderTools to support favorites filter
function renderTools(searchQuery = '') {
    const app = document.getElementById('app');

    requestAnimationFrame(() => {
        app.innerHTML = '';

        // Filter plugins
        let filteredPlugins = plugins;

        // Filter by favorites if enabled
        if (showFavoritesOnly) {
            const favorites = Favorites.getAll();
            filteredPlugins = filteredPlugins.filter(p => favorites.has(p.id));
        }

        // Filter by category
        if (currentCategory !== 'all') {
            filteredPlugins = filteredPlugins.filter(p => p.categoryId === currentCategory);
        }

        // ... rest of existing filter code ...
    });
}

// Update createToolCard to add favorite button
function createToolCard(plugin) {
    const card = document.createElement('div');
    card.className = 'tool-card';
    card.dataset.pluginId = plugin.id;

    // Make card clickable
    const link = document.createElement('a');
    link.href = plugin.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'card-link';

    // Add favorite button
    const favBtn = document.createElement('button');
    favBtn.className = 'card-favorite-btn';
    favBtn.ariaLabel = `Toggle favorite for ${plugin.name}`;
    favBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`;

    if (Favorites.has(plugin.id)) {
        favBtn.classList.add('active');
    }

    favBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const isFav = Favorites.toggle(plugin.id);
        favBtn.classList.toggle('active', isFav);
        updateFavoritesCount();

        // If in favorites view, re-render
        if (showFavoritesOnly) {
            renderTools(document.getElementById('search-input').value);
        }
    });

    // ... rest of card creation ...

    return card;
}

// Update setupEventListeners for favorites toggle
function setupEventListeners() {
    // Favorites toggle
    const favToggle = document.getElementById('favorites-toggle');
    favToggle.addEventListener('click', () => {
        showFavoritesOnly = !showFavoritesOnly;
        favToggle.classList.toggle('active', showFavoritesOnly);

        // Re-render tools
        renderTools(document.getElementById('search-input').value);
    });

    // Update favorites count on changes
    Favorites.onChange((favorites) => {
        updateFavoritesCount();
    });

    // ... rest of existing event listeners ...
}

// Update favorites count display
function updateFavoritesCount() {
    const count = Favorites.getAll().size;
    const countEl = document.querySelector('.favorites-count');
    if (countEl) {
        countEl.textContent = count;
    }
}
```

**Step 5: Add favorites script to index.html**

```html
<script src="js/favorites.js"></script>
```

**Step 6: Test favorites**

- Click heart icon on card - should highlight
- Click favorites toggle in header - should show only favorites
- Refresh page - favorites should persist
- Remove favorite - should unhighlight

**Step 7: Commit**

```bash
git add js/favorites.js js/app.js css/styles.css index.html
git commit -m "feat: add favorites feature with localStorage"
```

---

## Task 12: Add Performance Monitoring

**Priority:** Low - Observability
**Files:**
- Create: `js/performance.js`
- Modify: `index.html`

**Step 1: Create performance monitoring**

Create file: `js/performance.js`

```javascript
/**
 * Performance monitoring utilities
 */

const PerformanceMonitor = {
    metrics: {},

    /**
     * Start measuring a metric
     * @param {string} name - Metric name
     */
    start(name) {
        this.metrics[name] = performance.now();
    },

    /**
     * End measuring a metric
     * @param {string} name - Metric name
     * @returns {number} Duration in milliseconds
     */
    end(name) {
        if (this.metrics[name] === undefined) {
            console.warn(`Metric "${name}" was not started`);
            return 0;
        }

        const duration = performance.now() - this.metrics[name];
        delete this.metrics[name];

        console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
        return duration;
    },

    /**
     * Measure Web Vitals
     */
    measureWebVitals() {
        // Largest Contentful Paint
        new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            console.log(`[Web Vitals] LCP: ${lastEntry.startTime.toFixed(2)}ms`);
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay
        new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach((entry) => {
                console.log(`[Web Vitals] FID: ${entry.processingStart - entry.startTime.toFixed(2)}ms`);
            });
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift
        let clsScore = 0;
        new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
                if (!entry.hadRecentInput) {
                    clsScore += entry.value;
                    console.log(`[Web Vitals] CLS: ${clsScore.toFixed(4)}`);
                }
            });
        }).observe({ entryTypes: ['layout-shift'] });
    },

    /**
     * Log navigation timing
     */
    logNavigationTiming() {
        if (!performance.getEntriesByType) return;

        const timing = performance.getEntriesByType('navigation')[0];
        if (!timing) return;

        const metrics = {
            'DNS Lookup': timing.domainLookupEnd - timing.domainLookupStart,
            'TCP Connection': timing.connectEnd - timing.connectStart,
            'Request Time': timing.responseStart - timing.requestStart,
            'Response Time': timing.responseEnd - timing.responseStart,
            'DOM Processing': timing.domComplete - timing.domInteractive,
            'Load Complete': timing.loadEventEnd - timing.navigationStart
        };

        console.log('[Navigation Timing]', metrics);
    },

    /**
     * Monitor render performance
     */
    monitorRenderPerformance() {
        // Track long tasks
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    list.getEntries().forEach((entry) => {
                        if (entry.duration > 50) {
                            console.warn(`[Performance] Long task detected: ${entry.duration.toFixed(2)}ms`);
                        }
                    });
                });
                observer.observe({ entryTypes: ['longtask'] });
            } catch (e) {
                // longtask not supported
            }
        }
    },

    /**
     * Initialize performance monitoring
     */
    init() {
        // Wait for page load
        if (document.readyState === 'loading') {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    this.logNavigationTiming();
                }, 0);
            });
        } else {
            this.logNavigationTiming();
        }

        this.measureWebVitals();
        this.monitorRenderPerformance();

        // Log on visibility change (background tab)
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                console.log('[Performance] Page hidden at:', performance.now().toFixed(2), 'ms');
            }
        });
    }
};

// Initialize
PerformanceMonitor.init();
window.PerformanceMonitor = PerformanceMonitor;
```

**Step 2: Add script to index.html**

```html
<script src="js/performance.js"></script>
```

**Step 3: Test performance monitoring**

- Open browser console
- Refresh page
- Check for performance logs
- Navigate around the app

**Step 4: Commit**

```bash
git add js/performance.js index.html
git commit -m "feat: add performance monitoring"
```

---

## Task 13: Add Contributing Guide

**Priority:** Low - Documentation
**Files:**
- Create: `CONTRIBUTING.md`

**Step 1: Create contributing guide**

Create file: `CONTRIBUTING.md`

```markdown
# Contributing to UniPage

Thank you for your interest in contributing to UniPage!

## Development Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd unipage
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start a local server:
   ```bash
   npx serve -l 8080
   ```

4. Open http://localhost:8080 in your browser

## Adding New Tools

Edit `config/plugins.json`:

```json
{
  "plugins": [
    {
      "id": "unique-tool-id",
      "name": "工具名称",
      "nameEn": "Tool Name",
      "url": "https://tool-url.com",
      "categoryId": "chat",
      "icon": "🔧",
      "description": "工具描述",
      "descriptionEn": "Tool description",
      "tags": ["标签1", "标签2"],
      "featured": false
    }
  ]
}
```

## Adding New Categories

Edit `config/categories.json`:

```json
{
  "categories": [
    {
      "id": "new-category",
      "name": "分类名称",
      "nameEn": "Category Name",
      "icon": "🔖",
      "description": "分类描述"
    }
  ]
}
```

## Running Tests

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

## Code Style

- Use ES6+ JavaScript features
- Follow existing code formatting
- Add JSDoc comments for new functions
- Test your changes before submitting

## Submitting Changes

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request
```

**Step 2: Commit**

```bash
git add CONTRIBUTING.md
git commit -m "docs: add contributing guide"
```

---

## Task 14: Refactor Global Variables to Module

**Priority:** Medium - Code Quality
**Files:**
- Modify: `js/app.js`

**Step 1: Wrap app in IIFE/module**

Convert `js/app.js` to use an application module pattern:

```javascript
/**
 * UniPage Application
 */
const App = (() => {
    // Private state
    let categories = [];
    let plugins = [];
    let currentCategory = 'all';
    let showFavoritesOnly = false;

    // SVG Icons mapping
    const icons = {
        // ... existing icons ...
    };

    // Get icon by key or category
    function getIcon(key) {
        return icons[key] || icons['default'];
    }

    /**
     * Initialize the application
     * @async
     */
    async function init() {
        try {
            showLoadingState();

            [categories, plugins] = await Promise.all([
                fetchAndValidateConfig('config/categories.json', validateCategoriesConfig),
                fetchAndValidateConfig('config/plugins.json', validatePluginsConfig)
            ]);

            renderCategoryNav();
            renderTools();
            setupEventListeners();

        } catch (error) {
            console.error('Failed to initialize:', error);
            showError('Failed to load configuration. Please check your connection.');
        }
    }

    /**
     * Fetch configuration file
     * @async
     * @param {string} path - Path to configuration file
     * @returns {Promise<Array|Object>} Parsed configuration data
     */
    async function fetchConfig(path) {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`Failed to load ${path}`);
        }
        const data = await response.json();
        return data.categories || data.plugins || data;
    }

    // ... rest of functions with same pattern ...

    // Public API
    return {
        init,
        renderTools,
        getCurrentCategory: () => currentCategory,
        setCurrentCategory: (cat) => { currentCategory = cat; },
        getCategories: () => categories,
        getPlugins: () => plugins
    };
})();

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
} else {
    App.init();
}
```

**Step 2: Test refactored app**

- Refresh page - should work as before
- Search - should work
- Category filter - should work
- All features functional

**Step 3: Commit**

```bash
git add js/app.js
git commit -m "refactor: wrap app in module pattern to avoid global scope pollution"
```

---

## Task 15: Add Dark Mode Toggle

**Priority:** Low - UX Enhancement
**Files:**
- Modify: `js/app.js`
- Modify: `css/styles.css`
- Modify: `index.html`

**Step 1: Add dark mode CSS**

Add to `css/styles.css`:

```css
/* Dark mode toggle button */
.dark-mode-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: var(--radius-full);
    background: rgba(37, 99, 235, 0.1);
    color: var(--color-primary);
    transition: background-color var(--transition-base);
    cursor: pointer;
    border: none;
}

.dark-mode-toggle:hover {
    background: rgba(37, 99, 235, 0.2);
}

.dark-mode-toggle svg {
    width: 20px;
    height: 20px;
}

/* Manual dark mode class */
body.dark-mode {
    --color-bg: #0F172A;
    --color-text: #F1F5F9;
    --color-text-muted: #94A3B8;
    --glass-bg: rgba(30, 41, 59, 0.7);
    --glass-bg-hover: rgba(30, 41, 59, 0.85);
    --glass-border: 1px solid rgba(255, 255, 255, 0.1);
    --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

body.dark-mode .tool-card {
    border-color: rgba(255, 255, 255, 0.1);
}
```

**Step 2: Add toggle to HTML**

Add to header actions in `index.html`:

```html
<button id="dark-mode-toggle" class="dark-mode-toggle" aria-label="Toggle dark mode">
    <svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="1" x2="12" y2="3"/>
        <line x1="12" y1="21" x2="12" y2="23"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
        <line x1="1" y1="12" x2="3" y2="12"/>
        <line x1="21" y1="12" x2="23" y2="12"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
    <svg class="moon-icon" style="display:none;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
</button>
```

**Step 3: Add JavaScript for dark mode**

Add to `js/app.js`:

```javascript
/**
 * Initialize dark mode
 */
function initDarkMode() {
    const toggle = document.getElementById('dark-mode-toggle');
    const sunIcon = toggle.querySelector('.sun-icon');
    const moonIcon = toggle.querySelector('.moon-icon');

    // Check for saved preference or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && systemDark)) {
        document.body.classList.add('dark-mode');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    }

    toggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');

        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        sunIcon.style.display = isDark ? 'none' : 'block';
        moonIcon.style.display = isDark ? 'block' : 'none';
    });
}

// Call in init function
async function init() {
    try {
        // ... existing code ...

        initDarkMode();
    } catch (error) {
        // ...
    }
}
```

**Step 4: Test dark mode**

- Click toggle - should switch to dark mode
- Refresh page - preference should persist
- Check system preference works on first visit

**Step 5: Commit**

```bash
git add js/app.js css/styles.css index.html
git commit -m "feat: add dark mode toggle with system preference detection"
```

---

## Task 16: Add Keyboard Shortcuts

**Priority:** Low - Accessibility
**Files:**
- Create: `js/shortcuts.js`
- Modify: `index.html`

**Step 1: Create shortcuts module**

Create file: `js/shortcuts.js`

```javascript
/**
 * Keyboard shortcuts
 */

const KeyboardShortcuts = {
    shortcuts: {
        '/': 'focus search',
        'Escape': 'clear search',
        'ctrl+f': 'focus search',
        '1': 'show all',
        '2': 'show chat',
        '3': 'show code',
        '4': 'show image',
        '5': 'show writing',
        '6': 'show audio',
        '7': 'show productivity',
    },

    categoryMap: {
        '1': 'all',
        '2': 'chat',
        '3': 'code',
        '4': 'image',
        '5': 'writing',
        '6': 'audio',
        '7': 'productivity'
    },

    init() {
        document.addEventListener('keydown', (e) => {
            // Ignore if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                if (e.key === 'Escape') {
                    e.target.blur();
                }
                return;
            }

            // Slash to focus search
            if (e.key === '/') {
                e.preventDefault();
                document.getElementById('search-input').focus();
                return;
            }

            // Ctrl+F to focus search
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                document.getElementById('search-input').focus();
                return;
            }

            // Number keys for categories
            if (this.categoryMap[e.key]) {
                const categoryId = this.categoryMap[e.key];
                const btn = document.querySelector(`.category-btn[data-category-id="${categoryId}"]`);
                if (btn) {
                    btn.click();
                }
                return;
            }
        });

        // Show help on first visit
        if (!localStorage.getItem('shortcuts-shown')) {
            this.showHelp();
            localStorage.setItem('shortcuts-shown', 'true');
        }
    },

    showHelp() {
        const help = document.createElement('div');
        help.className = 'shortcuts-help';
        help.innerHTML = `
            <div class="shortcuts-help-content">
                <h3>Keyboard Shortcuts</h3>
                <dl>
                    <dt><kbd>/</kbd></dt><dd>Focus search</dd>
                    <dt><kbd>Esc</kbd></dt><dd>Clear input</dd>
                    <dt><kbd>1-7</kbd></dt><dd>Switch categories</dd>
                </dl>
                <button class="close-help">Got it!</button>
            </div>
        `;
        document.body.appendChild(help);

        help.querySelector('.close-help').addEventListener('click', () => {
            help.remove();
        });
    }
};

KeyboardShortcuts.init();
```

**Step 2: Add CSS for help**

Add to `css/styles.css`:

```css
.shortcuts-help {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.shortcuts-help-content {
    background: var(--glass-bg);
    backdrop-filter: var(--glass-blur);
    padding: var(--spacing-xl);
    border-radius: var(--radius-lg);
    max-width: 400px;
}

.shortcuts-help-content h3 {
    margin-bottom: var(--spacing-md);
}

.shortcuts-help-content dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--spacing-sm);
}

.shortcuts-help-content dt kbd {
    background: var(--color-primary);
    color: white;
    padding: 0.25rem 0.5rem;
    border-radius: var(--radius-sm);
    font-family: monospace;
}

.shortcuts-help-content .close-help {
    margin-top: var(--spacing-md);
    width: 100%;
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--color-primary);
    color: white;
    border: none;
    border-radius: var(--radius-md);
    cursor: pointer;
}
```

**Step 3: Add script to HTML**

```html
<script src="js/shortcuts.js"></script>
```

**Step 4: Test shortcuts**

- Press `/` - search should focus
- Press number keys - should switch categories
- First visit - should show help

**Step 5: Commit**

```bash
git add js/shortcuts.js css/styles.css index.html
git commit -m "feat: add keyboard shortcuts for navigation"
```

---

## Summary

This plan covers 16 tasks organized by priority:

### Critical (Bug Fix)
- Task 1: Fix DOM duplication bug

### High Priority
- Task 2: Add JSDoc documentation
- Task 3: Add configuration validation
- Task 6: Add unit tests with Vitest

### Medium Priority
- Task 4: Improve search with debounce
- Task 5: Add loading states
- Task 7: Add E2E tests with Playwright
- Task 8: Add CSP headers
- Task 14: Refactor to module pattern

### Low Priority (Enhancements)
- Task 9: Add service worker
- Task 10: Add analytics
- Task 11: Add favorites feature
- Task 12: Add performance monitoring
- Task 13: Add contributing guide
- Task 15: Add dark mode toggle
- Task 16: Add keyboard shortcuts

---

## Execution Handoff

Plan complete and saved to `docs/plans/2026-01-20-unipage-optimization.md`. Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

Which approach?
