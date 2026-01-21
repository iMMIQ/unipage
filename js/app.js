import { validateCategoriesConfig, validatePluginsConfig } from './validation.js';

// Configuration cache
let categories = [];
let plugins = [];
let currentCategory = 'all';
let currentLazyObserver = null;

// SVG Icons mapping
const icons = {
    // Category icons
    'all': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    'sparkles': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M5 19l.5-1.5L7 17l-1.5-.5L5 15l-.5 1.5L3 17l1.5.5z"/></svg>`,
    'chat': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    'code': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    'image': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    'writing': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    'audio': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
    'productivity': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,

    // External link icon for cards
    'external': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,

    // Default icon
    'default': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`
};

/**
 * Build a search index for faster lookups
 * @param {Array} plugins - Array of plugin objects
 * @returns {Map} Search index Map
 */
function buildSearchIndex(plugins) {
    const index = new Map();

    plugins.forEach(plugin => {
        const searchableText = [
            plugin.name,
            plugin.nameEn || '',
            plugin.description || '',
            plugin.descriptionEn || '',
            ...(plugin.tags || [])
        ].join(' ').toLowerCase();

        index.set(plugin.id, {
            plugin,
            searchableText
        });
    });

    return index;
}

/**
 * Optimized search using pre-built index
 * @param {string} query - Search query
 * @returns {Array} Filtered plugins
 */
function searchPlugins(query) {
    if (!query || !query.trim()) {
        return plugins;
    }

    const terms = query.toLowerCase().trim().split(/\s+/);
    const results = [];

    for (const [id, data] of window.searchIndex) {
        let matchesAllTerms = true;

        for (const term of terms) {
            if (!data.searchableText.includes(term)) {
                matchesAllTerms = false;
                break;
            }
        }

        if (matchesAllTerms) {
            results.push(data.plugin);
        }
    }

    return results;
}

// Wrap searchPlugins with monitoring
const monitoredSearch = window.PerformanceMonitor
    ? PerformanceMonitor.measureSearch(searchPlugins)
    : searchPlugins;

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

/**
 * Run task during browser idle time
 * @param {Function} callback - Task to run
 * @param {Object} options - Options for requestIdleCallback
 */
function runWhenIdle(callback, options = {}) {
    if ('requestIdleCallback' in window) {
        return window.requestIdleCallback(callback, options);
    } else {
        // Fallback for browsers without support
        return setTimeout(callback, 1);
    }
}

/**
 * Schedule non-critical analytics
 */
function scheduleAnalytics() {
    runWhenIdle(() => {
        // Track page view when browser is idle
        if (window.Analytics) {
            Analytics.trackPageView('home');
        }
    });
}

/**
 * Schedule preloading of category data
 */
function preloadCategoryData() {
    runWhenIdle(() => {
        // Preload hover states for category buttons
        const buttons = document.querySelectorAll('.category-btn');
        buttons.forEach(btn => {
            const categoryId = btn.dataset.categoryId;
            // Simulate pre-warming filter logic
            if (categoryId !== 'all') {
                plugins.filter(p => p.categoryId === categoryId);
            }
        });
    }, { timeout: 2000 });
}

/**
 * Get SVG icon markup by key
 * @param {string} key - Icon key to retrieve
 * @returns {string} SVG markup string
 */
function getIcon(key) {
    return icons[key] || icons['default'];
}

/**
 * Create lazy loading observer
 * @param {Function} callback - Callback when element is visible
 * @returns {IntersectionObserver}
 */
function createLazyObserver(callback) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                callback(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '50px'
    });
    return observer;
}

/**
 * Detect when fonts have loaded and apply fonts-loaded class
 */
function initFontLoading() {
    if ('fonts' in document) {
        Promise.all([
            document.fonts.load('400 1em DM Sans'),
            document.fonts.load('400 1em Space Grotesk')
        ]).then(() => {
            document.body.classList.add('fonts-loaded');
        }).catch(() => {
            // Fonts failed to load, system fonts will be used
            document.body.classList.add('fonts-loaded');
        });
    } else {
        // Fallback for browsers without FontFace API
        window.addEventListener('load', () => {
            document.body.classList.add('fonts-loaded');
        });
    }
}

/**
 * Initialize the application by loading configurations and rendering UI
 * @async
 * @returns {Promise<void>}
 * @throws {Error} When configuration files fail to load or validate
 */
async function init() {
    try {
        // Initialize font loading detection
        initFontLoading();

        // Show initial loading state
        showLoadingState();

        // Use cached config
        [categories, plugins] = await Promise.all([
            fetchConfigWithCache('config/categories.json', validateCategoriesConfig),
            fetchConfigWithCache('config/plugins.json', validatePluginsConfig)
        ]);

        // Build search index
        window.searchIndex = buildSearchIndex(plugins);

        // Render UI
        renderCategoryNav();
        renderTools();

        // Setup event listeners
        setupEventListeners();

        // Non-critical tasks during idle
        scheduleAnalytics();
        preloadCategoryData();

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

/**
 * Fetch and parse a JSON configuration file
 * @async
 * @param {string} path - Path to the configuration file
 * @returns {Promise<Array|Object>} Parsed configuration data
 * @throws {Error} When fetch fails or response is not OK
 */
async function fetchConfig(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
    }
    const data = await response.json();
    return data.categories || data.plugins || data;
}

/**
 * Fetch and validate configuration file
 * @async
 * @param {string} path - Path to the configuration file
 * @param {Function} validator - Validation function to apply
 * @returns {Promise<Array|Object>} Parsed and validated configuration data
 * @throws {Error} When fetch fails or validation fails
 */
async function fetchAndValidateConfig(path, validator) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
    }
    const data = await response.json();
    const validation = validator(data);

    if (!validation.valid) {
        console.error('Configuration validation failed:', validation.errors);
        throw new Error(`Invalid configuration: ${validation.errors.join('; ')}`);
    }

    return data.categories || data.plugins || data;
}

/**
 * Cache configuration in localStorage
 */
const ConfigCache = {
    CACHE_KEY_PREFIX: 'unipage_cache_',
    CACHE_VERSION_KEY: 'unipage_cache_version',
    CACHE_VERSION: '1',
    CACHE_DURATION: 1000 * 60 * 60, // 1 hour

    /**
     * Get cached config
     * @param {string} key - Cache key
     * @returns {Object|null} Cached data or null
     */
    get(key) {
        try {
            const cacheKey = this.CACHE_KEY_PREFIX + key;
            const cached = localStorage.getItem(cacheKey);

            if (!cached) return null;

            const data = JSON.parse(cached);

            // Check version
            const version = localStorage.getItem(this.CACHE_VERSION_KEY);
            if (version !== this.CACHE_VERSION) {
                this.clear();
                return null;
            }

            // Check expiry
            if (Date.now() - data.timestamp > this.CACHE_DURATION) {
                localStorage.removeItem(cacheKey);
                return null;
            }

            console.log(`[Cache] Hit for ${key}`);
            return data.value;
        } catch (e) {
            console.warn('[Cache] Get failed:', e);
            return null;
        }
    },

    /**
     * Set cached config
     * @param {string} key - Cache key
     * @param {Object} value - Value to cache
     */
    set(key, value) {
        try {
            const cacheKey = this.CACHE_KEY_PREFIX + key;
            const data = {
                value,
                timestamp: Date.now()
            };

            localStorage.setItem(cacheKey, JSON.stringify(data));
            localStorage.setItem(this.CACHE_VERSION_KEY, this.CACHE_VERSION);
            console.log(`[Cache] Set ${key}`);
        } catch (e) {
            console.warn('[Cache] Set failed:', e);
        }
    },

    /**
     * Clear all cache
     */
    clear() {
        Object.keys(localStorage)
            .filter(key => key.startsWith(this.CACHE_KEY_PREFIX))
            .forEach(key => localStorage.removeItem(key));
        localStorage.removeItem(this.CACHE_VERSION_KEY);
    }
};

/**
 * Fetch config with caching
 * @param {string} path - Config file path
 * @param {Function} validator - Validation function
 * @returns {Promise<Array>} Config data
 */
async function fetchConfigWithCache(path, validator) {
    const cacheKey = path.replace(/[^a-z0-9]/gi, '_');

    // Store whether this is categories or plugins based on path
    const isCategories = path.includes('categories');
    const cacheDataKey = isCategories ? 'categories' : 'plugins';

    // Try cache first
    const cached = ConfigCache.get(cacheKey);
    if (cached) {
        // Validate cached data - wrap in correct structure
        const validation = validator({ [cacheDataKey]: cached });
        if (validation.valid) {
            return cached;
        }
    }

    // Fetch from network
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
    }

    const data = await response.json();
    const config = data.categories || data.plugins || data;

    // Validate
    const validation = validator(data);
    if (!validation.valid) {
        console.error('Configuration validation failed:', validation.errors);
        throw new Error(`Invalid configuration: ${validation.errors.join('; ')}`);
    }

    // Cache the result
    ConfigCache.set(cacheKey, config);

    return config;
}

// Render category navigation in sidebar
function renderCategoryNav() {
    const nav = document.getElementById('category-nav');
    if (!nav) return;

    const fragment = document.createDocumentFragment();

    // Map category icons
    const iconMap = {
        'chat': 'chat',
        'code': 'code',
        'image': 'image',
        'writing': 'writing',
        'audio': 'audio',
        'productivity': 'productivity'
    };

    // Add "All" button
    const allBtn = createCategoryBtn({
        id: 'all',
        name: '全部',
        nameEn: 'All Tools',
        icon: 'sparkles'
    }, true);
    fragment.appendChild(allBtn);

    // Add category buttons
    categories.forEach(category => {
        const iconKey = iconMap[category.id] || 'sparkles';
        const btn = createCategoryBtn({
            id: category.id,
            name: category.name,
            nameEn: category.nameEn || category.name,
            icon: iconKey
        }, false);
        fragment.appendChild(btn);
    });

    nav.appendChild(fragment);
}

// Create sidebar category button
function createCategoryBtn(category, isActive) {
    const btn = document.createElement('button');
    btn.className = `category-btn ${isActive ? 'active' : ''}`;
    btn.dataset.categoryId = category.id;
    btn.innerHTML = `${getIcon(category.icon)} <span>${category.name}</span>`;
    btn.title = category.nameEn || category.name;
    return btn;
}

/**
 * Toggle sidebar open/closed (mobile)
 */
function toggleSidebar(forceState = null) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (!sidebar || !overlay) return;

    const isOpen = forceState !== null ? forceState : !sidebar.classList.contains('open');

    if (isOpen) {
        sidebar.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

/**
 * Close sidebar (mobile)
 */
function closeSidebar() {
    toggleSidebar(false);
}

/**
 * Render tools grid with optional filtering
 * @param {string} [searchQuery=''] - Optional search query to filter results
 * @returns {void}
 */
function renderTools(searchQuery = '') {
    const app = document.getElementById('app');

    requestAnimationFrame(() => {
        if (window.PerformanceMonitor) {
            PerformanceMonitor.mark('render_start');
        }

        // Use optimized search with monitoring
        let filteredPlugins = monitoredSearch(searchQuery);

        // Filter by category
        if (currentCategory !== 'all') {
            filteredPlugins = filteredPlugins.filter(p => p.categoryId === currentCategory);
        }

        app.innerHTML = '';

        if (currentCategory === 'all' && !searchQuery) {
            renderByCategory(app, filteredPlugins);
        } else {
            renderGrid(app, filteredPlugins);
        }

        if (window.PerformanceMonitor) {
            PerformanceMonitor.mark('render_end');
            PerformanceMonitor.measure('render', 'unipage_render_start', 'unipage_render_end');
        }
    });
}

// Render tools grouped by category using DocumentFragment for batch DOM operations
function renderByCategory(container, pluginsToRender) {
    const iconMap = {
        'chat': 'chat',
        'code': 'code',
        'image': 'image',
        'writing': 'writing',
        'audio': 'audio',
        'productivity': 'productivity'
    };

    // Use DocumentFragment for batch DOM operations
    const fragment = document.createDocumentFragment();

    categories.forEach(category => {
        const categoryPlugins = pluginsToRender.filter(p => p.categoryId === category.id);

        if (categoryPlugins.length === 0) return;

        const section = document.createElement('section');
        section.className = 'category-section';

        const title = document.createElement('h2');
        title.innerHTML = `${getIcon(iconMap[category.id] || 'sparkles')} ${category.name}`;
        section.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'tools-grid';

        // Batch card creation
        const gridFragment = document.createDocumentFragment();
        categoryPlugins.forEach(plugin => {
            gridFragment.appendChild(createToolCard(plugin));
        });
        grid.appendChild(gridFragment);

        section.appendChild(grid);
        fragment.appendChild(section);
    });

    // Single DOM operation
    container.appendChild(fragment);
}

// Render tools as a flat grid using DocumentFragment for batch DOM operations
function renderGrid(container, pluginsToRender) {
    if (pluginsToRender.length === 0) {
        container.innerHTML = '<p class="loading">No tools found</p>';
        return;
    }

    const grid = document.createElement('div');
    grid.className = 'tools-grid';

    // Clean up previous observer to prevent memory leak
    if (currentLazyObserver) {
        currentLazyObserver.disconnect();
        currentLazyObserver = null;
    }

    const lazyObserver = createLazyObserver((card) => {
        const pluginId = card.dataset.pluginId;
        const plugin = plugins.find(p => p.id === pluginId);
        if (plugin) {
            renderCardContent(card, plugin);
        }
    });

    currentLazyObserver = lazyObserver;

    // Use DocumentFragment for batch operations
    const fragment = document.createDocumentFragment();
    pluginsToRender.forEach((plugin, index) => {
        // Lazy load cards below the fold
        const card = createToolCard(plugin, index > 6);
        card.dataset.pluginId = plugin.id;

        if (index > 6) {
            lazyObserver.observe(card);
        }

        fragment.appendChild(card);
    });
    grid.appendChild(fragment);

    container.appendChild(grid);
}

/**
 * Render content into a tool card element
 * @param {HTMLAnchorElement} card - Card element to populate
 * @param {Object} plugin - Plugin configuration object
 */
function renderCardContent(card, plugin) {
    const header = document.createElement('div');
    header.className = 'tool-header';

    const icon = document.createElement('div');
    icon.className = 'tool-icon';
    icon.innerHTML = plugin.icon ? `<span>${plugin.icon}</span>` : getIcon('default');

    const info = document.createElement('div');
    info.className = 'tool-info';

    const title = document.createElement('h3');
    title.textContent = plugin.name;

    const desc = document.createElement('p');
    desc.textContent = plugin.description || plugin.descriptionEn || '';

    info.appendChild(title);
    info.appendChild(desc);
    header.appendChild(icon);
    header.appendChild(info);

    const tags = document.createElement('div');
    tags.className = 'tool-tags';

    if (plugin.tags && plugin.tags.length > 0) {
        plugin.tags.slice(0, 3).forEach(tag => {
            const tagEl = document.createElement('span');
            tagEl.className = 'tool-tag';
            tagEl.textContent = tag;
            tags.appendChild(tagEl);
        });
    }

    card.innerHTML = '';
    card.appendChild(header);
    card.appendChild(tags);
}

/**
 * Create a tool card element from plugin data
 * @param {Object} plugin - Plugin configuration object
 * @param {string} plugin.id - Unique plugin identifier
 * @param {string} plugin.name - Plugin display name
 * @param {string} plugin.url - Plugin URL
 * @param {string} [plugin.icon] - Plugin icon (emoji)
 * @param {string} [plugin.description] - Plugin description
 * @param {string[]} [plugin.tags] - Plugin tags
 * @param {boolean} [lazy=false] - Whether to render as lazy-loaded skeleton
 * @returns {HTMLAnchorElement} Configured tool card element
 */
function createToolCard(plugin, lazy = false) {
    const card = document.createElement('a');
    card.href = plugin.url;
    card.className = 'tool-card';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    // Add loading state placeholder
    if (lazy) {
        card.innerHTML = `
            <div class="skeleton-card skeleton">
                <div class="skeleton-icon skeleton"></div>
                <div class="skeleton-title skeleton"></div>
                <div class="skeleton-text skeleton"></div>
            </div>
        `;
    } else {
        renderCardContent(card, plugin);
    }

    return card;
}

// Setup event listeners
function setupEventListeners() {
    // Category navigation
    const categoryNav = document.getElementById('category-nav');
    if (categoryNav) {
        categoryNav.addEventListener('click', (e) => {
            const btn = e.target.closest('.category-btn');
            if (!btn) return;

            // Update active state
            document.querySelectorAll('.category-btn').forEach(b => {
                b.classList.remove('active');
            });
            btn.classList.add('active');

            // Update current category
            currentCategory = btn.dataset.categoryId;

            // Re-render tools
            const searchInput = document.getElementById('search-input');
            const searchValue = searchInput ? searchInput.value : '';
            renderTools(searchValue);

            // Close sidebar on mobile after selection
            if (window.innerWidth < 640) {
                closeSidebar();
            }
        });
    }

    // Search input with debounce
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        const debouncedSearch = debounce((query) => {
            renderTools(query);
        }, 300);

        searchInput.addEventListener('input', (e) => {
            debouncedSearch(e.target.value);
        });
    }

    // Sidebar toggle (mobile)
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => toggleSidebar());
    }

    // Sidebar overlay click to close
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => closeSidebar());
    }

    // Close sidebar on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const sidebar = document.getElementById('sidebar');
            if (sidebar && sidebar.classList.contains('open')) {
                closeSidebar();
            }
        }
    });

    // Handle window resize - close sidebar on desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth >= 640) {
                const sidebar = document.getElementById('sidebar');
                if (sidebar) {
                    sidebar.classList.remove('open');
                }
                const overlay = document.getElementById('sidebar-overlay');
                if (overlay) {
                    overlay.classList.remove('active');
                }
                document.body.style.overflow = '';
            }
        }, 150);
    });
}

// Show error message
function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="loading">${getIcon('default')} ${message}</div>`;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
