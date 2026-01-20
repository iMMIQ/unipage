// Configuration cache
let categories = [];
let plugins = [];
let currentCategory = 'all';

// Initialize application
async function init() {
    try {
        // Load configurations
        [categories, plugins] = await Promise.all([
            fetchConfig('config/categories.json'),
            fetchConfig('config/plugins.json')
        ]);

        // Render UI
        renderCategoryNav();
        renderSearchBox();
        renderTools();

        // Setup event listeners
        setupEventListeners();

    } catch (error) {
        console.error('Failed to initialize:', error);
        showError('Failed to load configuration. Please check your connection.');
    }
}

// Fetch configuration file
async function fetchConfig(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
    }
    const data = await response.json();
    return data.categories || data.plugins || data;
}

// Render category navigation
function renderCategoryNav() {
    const nav = document.getElementById('category-nav');

    // Add "All" button
    const allBtn = createCategoryBtn({
        id: 'all',
        name: '全部',
        nameEn: 'All',
        icon: '🌟'
    }, true);

    nav.appendChild(allBtn);

    // Add category buttons
    categories.forEach(category => {
        const btn = createCategoryBtn(category, false);
        nav.appendChild(btn);
    });
}

// Create category button
function createCategoryBtn(category, isActive) {
    const btn = document.createElement('button');
    btn.className = `category-btn ${isActive ? 'active' : ''}`;
    btn.dataset.categoryId = category.id;
    btn.innerHTML = `${category.icon} ${category.name}`;
    btn.title = category.nameEn || category.name;
    return btn;
}

// Render search box
function renderSearchBox() {
    const header = document.querySelector('header');
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';

    const searchInput = document.createElement('input');
    searchInput.id = 'search-input';
    searchInput.type = 'text';
    searchInput.placeholder = '🔍 搜索AI工具...';

    searchContainer.appendChild(searchInput);
    header.appendChild(searchContainer);
}

// Render tools grid
function renderTools(searchQuery = '') {
    const app = document.getElementById('app');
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
}

// Render tools grouped by category
function renderByCategory(container, pluginsToRender) {
    categories.forEach(category => {
        const categoryPlugins = pluginsToRender.filter(p => p.categoryId === category.id);

        if (categoryPlugins.length === 0) return;

        const section = document.createElement('section');
        section.className = 'category-section';

        const title = document.createElement('h2');
        title.innerHTML = `${category.icon} ${category.name}`;
        section.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'tools-grid';

        categoryPlugins.forEach(plugin => {
            grid.appendChild(createToolCard(plugin));
        });

        section.appendChild(grid);
        container.appendChild(section);
    });
}

// Render tools as a flat grid
function renderGrid(container, pluginsToRender) {
    if (pluginsToRender.length === 0) {
        container.innerHTML = '<p class="loading">未找到匹配的工具</p>';
        return;
    }

    const grid = document.createElement('div');
    grid.className = 'tools-grid';

    pluginsToRender.forEach(plugin => {
        grid.appendChild(createToolCard(plugin));
    });

    container.appendChild(grid);
}

// Create tool card element
function createToolCard(plugin) {
    const card = document.createElement('a');
    card.href = plugin.url;
    card.className = 'tool-card';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const icon = document.createElement('div');
    icon.className = 'tool-icon';
    icon.textContent = plugin.icon || '🔗';

    const info = document.createElement('div');
    info.className = 'tool-info';

    const title = document.createElement('h3');
    title.textContent = plugin.name;

    const desc = document.createElement('p');
    desc.textContent = plugin.description || plugin.descriptionEn || '';

    info.appendChild(title);
    info.appendChild(desc);

    const tags = document.createElement('div');
    tags.className = 'tool-tags';

    if (plugin.tags) {
        plugin.tags.forEach(tag => {
            const tagEl = document.createElement('span');
            tagEl.className = 'tool-tag';
            tagEl.textContent = tag;
            tags.appendChild(tagEl);
        });
    }

    card.appendChild(icon);
    card.appendChild(info);
    card.appendChild(tags);

    return card;
}

// Setup event listeners
function setupEventListeners() {
    // Category navigation
    document.getElementById('category-nav').addEventListener('click', (e) => {
        if (e.target.classList.contains('category-btn')) {
            // Update active state
            document.querySelectorAll('.category-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            e.target.classList.add('active');

            // Update current category
            currentCategory = e.target.dataset.categoryId;

            // Re-render tools
            const searchValue = document.getElementById('search-input').value;
            renderTools(searchValue);
        }
    });

    // Search input
    let searchTimeout;
    document.getElementById('search-input').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderTools(e.target.value);
        }, 300);
    });
}

// Show error message
function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="loading">⚠️ ${message}</div>`;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
