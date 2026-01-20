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
