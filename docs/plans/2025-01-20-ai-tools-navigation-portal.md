# AI Tools Navigation Portal Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a frontend navigation portal for AI tool links with a plugin-based architecture where developers can update content by modifying configuration files without recompiling the application.

**Architecture:**
- Single HTML page with vanilla JavaScript (no build step required)
- JSON-based configuration for plugins/categories
- CSS Grid/Flexbox for responsive layout
- Local file loading via fetch API or dynamic imports

**Tech Stack:**
- HTML5, CSS3, Vanilla JavaScript (ES6+)
- JSON for configuration
- No build tools or compilation required

---

## Task 1: Project Structure Setup

**Files:**
- Create: `index.html`
- Create: `css/styles.css`
- Create: `js/app.js`
- Create: `config/plugins.json`
- Create: `config/categories.json`

**Step 1: Create project root structure**

```bash
cd /home/ayd/code/unipage
mkdir -p css js config icons
```

**Step 2: Create base HTML file**

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Tools Navigation</title>
    <link rel="stylesheet" href="css/styles.css">
</head>
<body>
    <header>
        <h1>AI Tools Navigation</h1>
        <nav id="category-nav"></nav>
    </header>
    <main id="app"></main>
    <footer>
        <p>&copy; 2025 AI Tools Navigation</p>
    </footer>
    <script src="js/app.js" type="module"></script>
</body>
</html>
```

**Step 3: Initialize git repository**

```bash
git init
git add index.html
git commit -m "feat: initialize project with base HTML structure"
```

---

## Task 2: CSS Styling System

**Files:**
- Create: `css/styles.css`

**Step 1: Create base CSS with CSS variables**

```css
/* CSS Variables for theming */
:root {
    --bg-primary: #0f172a;
    --bg-secondary: #1e293b;
    --bg-card: #334155;
    --text-primary: #f1f5f9;
    --text-secondary: #94a3b8;
    --accent: #3b82f6;
    --accent-hover: #2563eb;
    --border: #475569;
    --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
    --transition: 0.2s ease;
}

/* Reset and base styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
    line-height: 1.6;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

/* Header styles */
header {
    background: var(--bg-secondary);
    padding: 2rem 1rem;
    text-align: center;
    border-bottom: 1px solid var(--border);
}

header h1 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

/* Category navigation */
#category-nav {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1rem;
}

.category-btn {
    padding: 0.5rem 1rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 2rem;
    color: var(--text-secondary);
    cursor: pointer;
    transition: var(--transition);
}

.category-btn:hover,
.category-btn.active {
    background: var(--accent);
    color: white;
    border-color: var(--accent);
}

/* Main content */
main {
    flex: 1;
    padding: 2rem 1rem;
    max-width: 1400px;
    margin: 0 auto;
    width: 100%;
}

/* Grid layout for cards */
.tools-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
}

/* Tool card */
.tool-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 1rem;
    padding: 1.5rem;
    transition: var(--transition);
    text-decoration: none;
    color: inherit;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.tool-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow);
    border-color: var(--accent);
}

.tool-icon {
    width: 48px;
    height: 48px;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    background: var(--bg-card);
}

.tool-info h3 {
    font-size: 1.25rem;
    color: var(--text-primary);
}

.tool-info p {
    color: var(--text-secondary);
    font-size: 0.875rem;
}

.tool-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.tool-tag {
    padding: 0.25rem 0.5rem;
    background: var(--bg-card);
    border-radius: 0.25rem;
    font-size: 0.75rem;
    color: var(--text-secondary);
}

/* Category section */
.category-section {
    margin-bottom: 3rem;
}

.category-section h2 {
    font-size: 1.75rem;
    margin-bottom: 1.5rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--border);
}

/* Footer */
footer {
    background: var(--bg-secondary);
    padding: 1.5rem;
    text-align: center;
    color: var(--text-secondary);
    border-top: 1px solid var(--border);
}

/* Search box */
.search-container {
    max-width: 500px;
    margin: 1rem auto;
}

#search-input {
    width: 100%;
    padding: 0.75rem 1rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 2rem;
    color: var(--text-primary);
    font-size: 1rem;
}

#search-input:focus {
    outline: none;
    border-color: var(--accent);
}

/* Loading state */
.loading {
    text-align: center;
    padding: 3rem;
    color: var(--text-secondary);
}

/* Responsive */
@media (max-width: 768px) {
    header h1 {
        font-size: 1.75rem;
    }

    .tools-grid {
        grid-template-columns: 1fr;
    }
}
```

**Step 2: Commit CSS**

```bash
git add css/styles.css
git commit -m "feat: add CSS styling with dark theme and responsive design"
```

---

## Task 3: Configuration System - Categories

**Files:**
- Create: `config/categories.json`

**Step 1: Create categories configuration**

```json
{
  "categories": [
    {
      "id": "chat",
      "name": "对话工具",
      "nameEn": "Chat Tools",
      "icon": "💬",
      "description": "AI聊天对话工具"
    },
    {
      "id": "code",
      "name": "代码助手",
      "nameEn": "Code Assistants",
      "icon": "💻",
      "description": "编程与代码生成工具"
    },
    {
      "id": "image",
      "name": "图像生成",
      "nameEn": "Image Generation",
      "icon": "🎨",
      "description": "AI图像与视频生成"
    },
    {
      "id": "writing",
      "name": "写作辅助",
      "nameEn": "Writing Tools",
      "icon": "✍️",
      "description": "文档与内容创作工具"
    },
    {
      "id": "audio",
      "name": "音频视频",
      "nameEn": "Audio & Video",
      "icon": "🎵",
      "description": "语音与视频处理工具"
    },
    {
      "id": "productivity",
      "name": "效率工具",
      "nameEn": "Productivity",
      "icon": "⚡",
      "description": "提升工作效率的AI工具"
    }
  ]
}
```

**Step 2: Commit categories config**

```bash
git add config/categories.json
git commit -m "feat: add categories configuration"
```

---

## Task 4: Configuration System - Plugins

**Files:**
- Create: `config/plugins.json`

**Step 1: Create plugins configuration**

```json
{
  "plugins": [
    {
      "id": "chatgpt",
      "name": "ChatGPT",
      "nameEn": "ChatGPT",
      "url": "https://chat.openai.com",
      "categoryId": "chat",
      "icon": "🤖",
      "description": "OpenAI的AI对话助手",
      "descriptionEn": "OpenAI's AI chat assistant",
      "tags": ["免费", "GPT-4", "对话"],
      "featured": true
    },
    {
      "id": "claude",
      "name": "Claude",
      "nameEn": "Claude",
      "url": "https://claude.ai",
      "categoryId": "chat",
      "icon": "🧠",
      "description": "Anthropic的AI助手",
      "descriptionEn": "Anthropic's AI assistant",
      "tags": ["免费", "长文本", "对话"],
      "featured": true
    },
    {
      "id": "copilot",
      "name": "GitHub Copilot",
      "nameEn": "GitHub Copilot",
      "url": "https://github.com/features/copilot",
      "categoryId": "code",
      "icon": "🐙",
      "description": "GitHub的AI编程助手",
      "descriptionEn": "GitHub's AI programming assistant",
      "tags": ["付费", "代码", "IDE"],
      "featured": true
    },
    {
      "id": "cursor",
      "name": "Cursor",
      "nameEn": "Cursor",
      "url": "https://cursor.sh",
      "categoryId": "code",
      "icon": "⚡",
      "description": "AI原生代码编辑器",
      "descriptionEn": "AI-native code editor",
      "tags": ["免费", "代码", "编辑器"],
      "featured": true
    },
    {
      "id": "midjourney",
      "name": "Midjourney",
      "nameEn": "Midjourney",
      "url": "https://www.midjourney.com",
      "categoryId": "image",
      "icon": "🖼️",
      "description": "高质量AI图像生成",
      "descriptionEn": "High-quality AI image generation",
      "tags": ["付费", "图像", "艺术"],
      "featured": true
    },
    {
      "id": "stable-diffusion",
      "name": "Stable Diffusion",
      "nameEn": "Stable Diffusion",
      "url": "https://stability.ai",
      "categoryId": "image",
      "icon": "🎭",
      "description": "开源AI图像生成模型",
      "descriptionEn": "Open-source AI image generation",
      "tags": ["开源", "图像", "本地部署"],
      "featured": false
    },
    {
      "id": "notion-ai",
      "name": "Notion AI",
      "nameEn": "Notion AI",
      "url": "https://www.notion.so/product/ai",
      "categoryId": "writing",
      "icon": "📝",
      "description": "Notion内置AI写作助手",
      "descriptionEn": "Notion's built-in AI writing assistant",
      "tags": ["付费", "笔记", "写作"],
      "featured": false
    },
    {
      "id": "elevenlabs",
      "name": "ElevenLabs",
      "nameEn": "ElevenLabs",
      "url": "https://elevenlabs.io",
      "categoryId": "audio",
      "icon": "🎙️",
      "description": "AI语音合成与克隆",
      "descriptionEn": "AI voice synthesis and cloning",
      "tags": ["免费试用", "语音", "TTS"],
      "featured": false
    }
  ]
}
```

**Step 2: Commit plugins config**

```bash
git add config/plugins.json
git commit -m "feat: add plugins configuration with AI tools"
```

---

## Task 5: Core Application JavaScript

**Files:**
- Create: `js/app.js`

**Step 1: Create main application logic**

```javascript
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
```

**Step 2: Commit main application**

```bash
git add js/app.js
git commit -m "feat: implement core application logic with plugin system"
```

---

## Task 6: README Documentation

**Files:**
- Create: `README.md`

**Step 1: Create project README**

```markdown
# AI Tools Navigation Portal

一个基于配置文件的AI工具导航页面，无需编译即可更新内容。

A plugin-based AI tools navigation portal that can be updated by modifying configuration files without recompilation.

## 特性 Features

- 🚀 无需编译，修改配置即更新
- 🎨 响应式设计，支持移动端
- 🔍 内置搜索功能
- 📂 分类浏览
- 🌙 深色主题

## 快速开始 Quick Start

### 方式一：直接打开 Direct Open

直接用浏览器打开 `index.html` 即可使用。

Simply open `index.html` in your browser.

### 方式二：本地服务器 Local Server

```bash
# 使用 Python
python -m http.server 8000

# 使用 Node.js
npx serve .

# 然后访问 http://localhost:8000
```

## 添加工具 Adding Tools

编辑 `config/plugins.json` 文件：

Edit `config/plugins.json`:

```json
{
  "plugins": [
    {
      "id": "your-tool-id",
      "name": "工具名称",
      "nameEn": "Tool Name",
      "url": "https://example.com",
      "categoryId": "chat",
      "icon": "🔗",
      "description": "工具描述",
      "descriptionEn": "Tool description",
      "tags": ["标签1", "标签2"],
      "featured": true
    }
  ]
}
```

## 添加分类 Adding Categories

编辑 `config/categories.json` 文件：

Edit `config/categories.json`:

```json
{
  "categories": [
    {
      "id": "your-category-id",
      "name": "分类名称",
      "nameEn": "Category Name",
      "icon": "📁",
      "description": "分类描述"
    }
  ]
}
```

## 项目结构 Project Structure

```
unipage/
├── index.html              # 主页面
├── css/
│   └── styles.css         # 样式文件
├── js/
│   └── app.js             # 应用逻辑
├── config/
│   ├── plugins.json       # 工具配置
│   └── categories.json    # 分类配置
├── icons/                 # 图标资源（可选）
└── README.md              # 项目文档
```

## 自定义样式 Customization

修改 `css/styles.css` 中的 CSS 变量即可更改主题：

Edit CSS variables in `css/styles.css` to customize the theme:

```css
:root {
    --bg-primary: #0f172a;
    --bg-secondary: #1e293b;
    --accent: #3b82f6;
    /* ... */
}
```

## License

MIT
```

**Step 2: Commit README**

```bash
git add README.md
git commit -m "docs: add comprehensive README documentation"
```

---

## Task 7: Testing and Verification

**Files:**
- Test: Manual testing in browser

**Step 1: Start local server**

```bash
cd /home/ayd/code/unipage
python3 -m http.server 8000
```

**Step 2: Open in browser**

Navigate to `http://localhost:8000`

**Step 3: Verify functionality**

Check the following:
- [ ] Page loads without errors
- [ ] All categories are displayed in navigation
- [ ] Category filtering works correctly
- [ ] Search functionality works
- [ ] Tool cards link to correct URLs
- [ ] Responsive design works on mobile
- [ ] Hover effects and transitions work

**Step 4: Test configuration updates**

1. Add a new tool to `config/plugins.json`
2. Refresh the page (Ctrl+R)
3. Verify the new tool appears without any rebuild

**Step 5: Final commit**

```bash
git add .
git commit -m "test: verify all functionality works correctly"
```

---

## Task 8: Optional Enhancements

These are optional improvements that can be added later:

### 8.1: Favicon Support

**Files:**
- Modify: `index.html`

Add to `<head>`:
```html
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🤖</text></svg>">
```

### 8.2: Meta Tags for SEO

**Files:**
- Modify: `index.html`

Add to `<head>`:
```html
<meta name="description" content="AI工具导航 - 收录各种实用的AI工具链接">
<meta name="keywords" content="AI, ChatGPT, 工具, 导航">
<meta property="og:title" content="AI Tools Navigation">
<meta property="og:description" content="A curated list of AI tools">
```

### 8.3: Loading Animation

**Files:**
- Modify: `css/styles.css`
- Modify: `js/app.js`

Add loading spinner while configuration loads.

### 8.4: Dark/Light Theme Toggle

**Files:**
- Modify: `css/styles.css`
- Modify: `js/app.js`
- Modify: `index.html`

Add theme switching functionality with localStorage persistence.

---

## Summary

This implementation creates a fully functional AI tools navigation portal with:

1. **Zero Build Step**: Pure HTML/CSS/JS, no compilation needed
2. **Plugin-based Architecture**: All content defined in JSON config files
3. **Easy Updates**: Developers just edit JSON files
4. **Responsive Design**: Works on all devices
5. **Search Functionality**: Real-time search across all tools
6. **Category Browsing**: Organized navigation by tool type
7. **Modern UI**: Dark theme with smooth animations

**Total Estimated Time:** 2-3 hours for initial implementation
