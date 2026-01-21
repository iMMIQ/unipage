# Left Sidebar Categories Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move tool categories from horizontal pills to a vertical left sidebar navigation

**Architecture:** Convert the current horizontal category navigation (`.category-nav`) into a fixed left sidebar with collapsible functionality on mobile. The main content area will shift to accommodate the sidebar on desktop, and the sidebar will become a collapsible drawer on mobile.

**Tech Stack:** Vanilla JavaScript, CSS (Grid/Flexbox), existing glassmorphism design system

---

## Task 1: Update HTML structure for sidebar layout

**Files:**
- Modify: `index.html:68-122`

**Step 1: Read current HTML structure**

Run: `cat index.html`
Expected: See current page-wrapper structure with main content area

**Step 2: Add sidebar container before main content**

Replace the `<div class="page-wrapper">` section to include a sidebar:

```html
<div class="page-wrapper">
    <!-- Sidebar Toggle (mobile only) -->
    <button id="sidebar-toggle" class="sidebar-toggle" aria-label="Toggle menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
    </button>

    <!-- Overlay for mobile sidebar -->
    <div id="sidebar-overlay" class="sidebar-overlay" aria-hidden="true"></div>

    <!-- Left Sidebar -->
    <aside id="sidebar" class="sidebar">
        <div class="sidebar-header">
            <div class="logo">
                <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5"/>
                    <path d="M2 12l10 5 10-5"/>
                </svg>
                <span>UniPage</span>
            </div>
        </div>

        <!-- Search in Sidebar -->
        <div class="sidebar-search">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
                id="search-input"
                type="text"
                placeholder="Search tools..."
                aria-label="Search AI tools"
            />
        </div>

        <!-- Category Navigation in Sidebar -->
        <nav id="category-nav" class="sidebar-nav" aria-label="Category navigation">
            <!-- Categories will be rendered here by JS -->
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
            <a href="https://github.com" class="btn-github" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
                </svg>
                <span>GitHub</span>
            </a>
        </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
        <!-- Hero Section (simplified) -->
        <section class="hero">
            <h1 class="hero-title">Discover AI Tools</h1>
            <p class="hero-subtitle">Curated directory of the best AI-powered tools and services</p>
        </section>

        <!-- Tools Container -->
        <div id="app" class="app-content"></div>
    </main>

    <!-- Footer -->
    <footer class="glass-footer">
        <p>&copy; 2025 UniPage. Discover the best AI tools.</p>
    </footer>
</div>
```

**Step 3: Verify HTML changes**

Run: `cat index.html | grep -A 5 "sidebar"`
Expected: Sidebar elements present in HTML

**Step 4: Commit**

```bash
git add index.html
git commit -m "feat: add sidebar HTML structure"
```

---

## Task 2: Add CSS for sidebar layout (desktop)

**Files:**
- Modify: `css/styles.css:140-165` (Update page-wrapper styles)
- Add: New sidebar styles in `css/styles.css` (after header section)

**Step 1: Update page-wrapper for sidebar layout**

Find and replace the `.page-wrapper` section around line 140-147:

```css
/* Page wrapper with sidebar */
.page-wrapper {
    position: relative;
    z-index: 1;
    min-height: 100vh;
    display: grid;
    grid-template-columns: 280px 1fr;
    grid-template-areas: "sidebar main"
                         "footer footer";
}
```

**Step 2: Remove old header styles**

Delete or comment out the `.glass-header` and `.header-content` sections (lines 149-219) as they're now in the sidebar.

**Step 3: Add sidebar base styles**

Add after the page-wrapper section:

```css
/* ============================================
   Sidebar Navigation
   ============================================ */
.sidebar {
    grid-area: sidebar;
    position: sticky;
    top: 0;
    height: 100vh;
    background: var(--glass-bg);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border-right: var(--glass-border);
    display: flex;
    flex-direction: column;
    padding: var(--spacing-lg);
    z-index: 50;
    overflow-y: auto;
}

.sidebar-header {
    margin-bottom: var(--spacing-lg);
}

.sidebar-header .logo {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 700;
    font-size: 1.25rem;
    color: var(--color-primary);
}

.sidebar-search {
    position: relative;
    margin-bottom: var(--spacing-lg);
}

.sidebar-search .search-icon {
    position: absolute;
    left: var(--spacing-md);
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    color: var(--color-text-muted);
    pointer-events: none;
}

.sidebar-search input {
    width: 100%;
    padding: var(--spacing-sm) var(--spacing-md) var(--spacing-sm) 2.5rem;
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    color: var(--color-text);
    transition: border-color var(--transition-base);
}

.sidebar-search input:focus {
    outline: none;
    border-color: var(--color-primary);
}

/* Sidebar Navigation */
.sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
    flex: 1;
}

.sidebar-nav .category-btn {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    width: 100%;
    padding: var(--spacing-md);
    background: transparent;
    border: none;
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--color-text);
    cursor: pointer;
    text-align: left;
    transition: background-color var(--transition-base), color var(--transition-base);
}

.sidebar-nav .category-btn:hover {
    background: rgba(37, 99, 235, 0.08);
}

.sidebar-nav .category-btn.active {
    background: var(--color-primary);
    color: white;
}

.sidebar-nav .category-btn:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
}

.sidebar-nav .category-btn svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
}

/* Sidebar Footer */
.sidebar-footer {
    margin-top: auto;
    padding-top: var(--spacing-md);
    border-top: 1px solid rgba(37, 99, 235, 0.1);
}

.sidebar-footer .btn-github {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    background: rgba(37, 99, 235, 0.1);
    border-radius: var(--radius-md);
    color: var(--color-primary);
    text-decoration: none;
    font-size: 0.875rem;
    font-weight: 500;
    transition: background-color var(--transition-base);
}

.sidebar-footer .btn-github:hover {
    background: rgba(37, 99, 235, 0.2);
}

.sidebar-footer .btn-github svg {
    width: 20px;
    height: 20px;
}

/* Main content area */
.main-content {
    grid-area: main;
    min-height: 100vh;
}

/* Update footer grid area */
.glass-footer {
    grid-area: footer;
    background: var(--glass-bg);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border-top: var(--glass-border);
    padding: var(--spacing-lg);
    text-align: center;
    color: var(--color-text-muted);
    font-size: 0.875rem;
}

/* Hide old category-nav styles */
.category-nav {
    display: none;
}
```

**Step 4: Update hero section for main content**

Find `.hero` section and update:

```css
.hero {
    text-align: center;
    padding: var(--spacing-xl) var(--spacing-md) var(--spacing-lg);
    max-width: 800px;
    margin: 0 auto;
}
```

**Step 5: Remove old search-wrapper styles (no longer needed)**

Delete or comment out the `.search-wrapper` section (lines 249-256).

**Step 6: Test CSS changes**

Run: Open `index.html` in browser
Expected: Sidebar appears on left, content on right

**Step 7: Commit**

```bash
git add css/styles.css
git commit -m "feat: add desktop sidebar styles"
```

---

## Task 3: Add mobile sidebar styles (collapsible drawer)

**Files:**
- Modify: `css/styles.css` (Add mobile sidebar styles)

**Step 1: Add mobile sidebar toggle button and overlay styles**

Add before the existing responsive section (before line 559):

```css
/* ============================================
   Mobile Sidebar (Collapsible)
   ============================================ */
.sidebar-toggle {
    display: none;
    position: fixed;
    top: var(--spacing-md);
    left: var(--spacing-md);
    z-index: 101;
    width: 40px;
    height: 40px;
    background: var(--glass-bg);
    backdrop-filter: var(--glass-blur);
    border: var(--glass-border);
    border-radius: var(--radius-md);
    color: var(--color-text);
    cursor: pointer;
    padding: var(--spacing-sm);
    transition: background-color var(--transition-base);
}

.sidebar-toggle:hover {
    background: var(--glass-bg-hover);
}

.sidebar-toggle:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
}

.sidebar-toggle svg {
    width: 24px;
    height: 24px;
}

.sidebar-overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 99;
    opacity: 0;
    transition: opacity var(--transition-base);
}

.sidebar-overlay.active {
    opacity: 1;
}
```

**Step 2: Update existing mobile responsive section**

Find `@media (max-width: 640px)` and update the layout:

```css
@media (max-width: 640px) {
    .page-wrapper {
        grid-template-columns: 1fr;
        grid-template-areas: "main"
                             "footer";
    }

    /* Mobile sidebar as drawer */
    .sidebar {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        width: 280px;
        max-width: 85vw;
        transform: translateX(-100%);
        transition: transform var(--transition-base);
        z-index: 100;
        box-shadow: 2px 0 16px rgba(0, 0, 0, 0.1);
    }

    .sidebar.open {
        transform: translateX(0);
    }

    .sidebar-toggle {
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .sidebar-overlay {
        display: block;
    }

    .sidebar-overlay.active {
        display: block;
    }

    /* Add padding for toggle button */
    .main-content {
        padding-top: 60px;
    }

    .hero {
        padding: var(--spacing-lg) var(--spacing-md) var(--spacing-md);
    }

    .hero-title {
        font-size: 1.75rem;
    }

    .hero-subtitle {
        font-size: 1rem;
    }

    .tools-grid {
        grid-template-columns: 1fr;
    }

    /* Hide old desktop header elements on mobile */
    .glass-header {
        display: none;
    }

    .orb-1 {
        width: 250px;
        height: 250px;
        top: -50px;
        right: -50px;
    }

    .orb-2 {
        width: 200px;
        height: 200px;
        bottom: 5%;
        left: -30px;
    }

    .orb-3 {
        width: 150px;
        height: 150px;
    }
}
```

**Step 3: Test mobile responsiveness**

Run: Open DevTools, enable mobile view (iPhone SE)
Expected: Sidebar hidden, toggle button visible, clicking opens sidebar

**Step 4: Commit**

```bash
git add css/styles.css
git commit -m "feat: add mobile collapsible sidebar"
```

---

## Task 4: Update JavaScript for sidebar interactions

**Files:**
- Modify: `js/app.js:428-476` (Update renderCategoryNav function)
- Modify: `js/app.js:682-710` (Update setupEventListeners function)

**Step 1: Update renderCategoryNav for sidebar**

Find the `renderCategoryNav` function and update it:

```javascript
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
```

**Step 2: Add sidebar toggle functionality**

Add these new functions after the `createCategoryBtn` function:

```javascript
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
```

**Step 3: Update setupEventListeners to include sidebar**

Find and replace the `setupEventListeners` function:

```javascript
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
```

**Step 4: Remove old hero category navigation**

Find and remove/update the hero section HTML if it still references the old category-nav in the wrong place.

**Step 5: Test JavaScript functionality**

Run: Open browser console, test:
- Category clicking updates active state
- Search still works
- Mobile toggle opens/closes sidebar
- Overlay click closes sidebar
- Escape key closes sidebar

**Step 6: Commit**

```bash
git add js/app.js
git commit -m "feat: add sidebar interaction handlers"
```

---

## Task 5: Update critical inline CSS for FCP

**Files:**
- Modify: `index.html:10-55` (Critical CSS section)

**Step 1: Update critical CSS for new layout**

Replace the critical `<style>` block with sidebar-specific critical styles:

```html
<style id="critical-css">
body {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
.page-wrapper {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 280px 1fr;
}
@media (max-width: 640px) {
    .page-wrapper {
        grid-template-columns: 1fr;
    }
}
.skeleton {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite;
}
@keyframes skeleton-loading {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}
</style>
```

**Step 2: Verify critical CSS loads**

Run: Reload page, check initial render
Expected: Layout renders without FOUC

**Step 3: Commit**

```bash
git add index.html
git commit -m "perf: update critical CSS for sidebar layout"
```

---

## Task 6: Update loading.css for sidebar skeleton

**Files:**
- Modify: `css/loading.css`

**Step 1: Update or verify loading.css**

Ensure skeleton loading styles work with the new layout. The existing skeleton-card styles should work, but verify the selector targets are correct.

**Step 2: Test loading states**

Run: Open browser with throttling (Slow 3G)
Expected: Skeleton cards display properly in main content area

**Step 3: Commit if changes needed**

```bash
git add css/loading.css
git commit -m "fix: update loading states for sidebar layout"
```

---

## Task 7: Clean up unused styles

**Files:**
- Modify: `css/styles.css`

**Step 1: Remove unused horizontal category-nav styles**

Find and remove the old `.category-nav` and `.category-btn` styles that were for horizontal layout (around lines 299-353).

**Step 2: Remove unused .search-wrapper styles**

Remove the old `.search-wrapper` section if still present.

**Step 3: Verify no broken styles**

Run: Browser audit (DevTools > Lighthouse)
Expected: No CSS errors, all styles applied correctly

**Step 4: Commit**

```bash
git add css/styles.css
git commit -m "refactor: remove unused horizontal nav styles"
```

---

## Task 8: Final testing and verification

**Files:**
- Test: All files

**Step 1: Desktop browser testing**

Run: Open in Chrome/Firefox/Safari (desktop)
Verify:
- Sidebar visible on left, fixed position
- Categories render vertically
- Search works
- Clicking category filters tools
- Active state shows correctly
- Footer at bottom
- GitHub link works
- Glassmorphism effects present

**Step 2: Mobile browser testing**

Run: Open DevTools mobile emulation (iPhone SE, iPhone 12 Pro)
Verify:
- Sidebar hidden by default
- Toggle button visible
- Clicking toggle opens sidebar drawer
- Overlay present and dismissible
- Category selection closes sidebar
- Search accessible in sidebar
- Content area has correct padding
- Smooth transitions

**Step 3: Keyboard accessibility testing**

Run: Use Tab key navigation
Verify:
- Tab order makes sense
- Focus visible on all interactive elements
- Escape closes sidebar
- Arrow keys work in category list (if applicable)

**Step 4: Performance verification**

Run: Lighthouse audit
Expected:
- Performance score > 90
- No CLS (Cumulative Layout Shift)
- FCP under 1.5s
- Accessibility score > 90

**Step 5: Cross-browser compatibility**

Run: Test in Firefox, Safari, Edge
Verify: Consistent appearance and behavior

**Step 6: Final commit if any fixes needed**

```bash
git add .
git commit -m "fix: final adjustments from testing"
```

---

## Task 9: Documentation update (optional)

**Files:**
- Modify: `README.md` (if it describes the UI)

**Step 1: Update README if needed**

If the README describes the UI layout, update it to reflect the new sidebar navigation.

**Step 2: Commit**

```bash
git add README.md
git commit -m "docs: update README for sidebar navigation"
```

---

## Testing Checklist

After completing all tasks, verify:

- [ ] Desktop sidebar displays correctly
- [ ] Mobile toggle button visible and functional
- [ ] Mobile sidebar drawer slides in/out
- [ ] Overlay dismisses sidebar on click
- [ ] Category filtering works
- [ ] Search functionality works
- [ ] Active category state shows correctly
- [ ] GitHub link works
- [ ] Footer displays at bottom
- [ ] No horizontal scroll on any screen size
- [ ] Keyboard navigation works
- [ ] Escape key closes sidebar
- [ ] Window resize handles correctly
- [ ] Glassmorphism effects present
- [ ] Performance scores acceptable
- [ ] No console errors
