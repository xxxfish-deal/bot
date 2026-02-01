# 📝 私人日记 Web 应用

一个 Twitter/X 风格的私人日记 Web 应用，帮助你记录和回顾日常生活。

## ✨ 功能特性

### 📝 写日记
- 简洁的发布输入框，支持 Markdown 格式
- 情绪标签选择（开心、难过、兴奋、平静等）
- 图片上传功能
- Ctrl/Cmd + Enter 快捷发布

### 📅 日历视图
- 月历导航
- 快速跳转到指定日期
- 显示每日日记数量标记
- 查看特定日期的日记详情

### 🔮 去年今日回忆
- 自动展示去年的今天
- 情绪统计可视化
- 年度写作统计
- 连续记录天数

### 🎨 设计特点
- 深色主题（Twitter/X 风格）
- 渐变色装饰
- 流畅的动画效果
- 完全响应式设计

## 🚀 快速开始

### 安装依赖

```bash
cd diary-app
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3000` 打开

### 构建生产版本

```bash
npm run build
```

## 📁 项目结构

```
diary-app/
├── index.html          # 入口 HTML
├── package.json        # 项目配置
├── vite.config.js      # Vite 配置
├── public/
│   └── favicon.svg     # 应用图标
└── src/
    ├── main.js         # 应用入口
    ├── App.vue         # 根组件
    ├── stores/
    │   └── diary.js    # Pinia 状态管理
    ├── components/
    │   ├── PostInput.vue       # 发布组件
    │   ├── TimelineFeed.vue    # 时间线组件
    │   ├── CalendarNav.vue     # 日历导航组件
    │   └── MemoriesWidget.vue  # 回忆组件
    └── styles/
        └── main.css    # 全局样式
```

## 🛠️ 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **Pinia** - Vue 状态管理
- **Vite** - 构建工具
- **date-fns** - 日期处理库
- **CSS3** - 动画和样式

## 📱 浏览器支持

- Chrome (最新版本)
- Firefox (最新版本)
- Safari (最新版本)
- Edge (最新版本)

## 💾 数据存储

所有数据存储在浏览器的 `localStorage` 中，不会发送到任何服务器，确保隐私安全。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
