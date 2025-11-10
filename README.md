# Typora Diagram Plus

> 统一图表插件 - 为 Typora 提供多种图表库支持

## 📊 项目简介

Typora Diagram Plus 是一个统一的图表渲染插件，旨在为 Typora 编辑器提供丰富的图表可视化功能。本插件整合了多种流行的图表库，让用户可以在 Markdown 文档中轻松创建各种专业图表。

## 🎯 支持的图表类型

### 专业图表库
- **ECharts** - 强大的数据可视化图表库
- **Chart.js** - 轻量级图表库
- **Mermaid** - 流程图、序列图、甘特图等
- **Draw.io** - 复杂图表编辑器

### 专业领域图表
- **WaveDrom** - 数字电路时序图
- **ABC Notation** - 五线谱乐谱
- **Marp** - Markdown 幻灯片
- **Markmap** - 思维导图
- **Calendar** - 日历视图

### 自定义可视化
- **Kanban** - 看板视图
- **Timeline** - 时间线
- **Chat** - 聊天气泡

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建插件

```bash
# 开发构建（保留日志）
npm run build

# 生产构建（移除日志）
npm run build:prod
```

### 部署到 Typora

```bash
# 开发模式部署
./deploy.sh

# 生产模式部署
./deploy.sh --prod
```

## 📁 项目结构

```
typora-plugin-diagram-plus/
├── src/
│   ├── main.ts           # 插件主入口
│   ├── settings.ts       # 设置面板
│   ├── utils.ts          # 工具函数
│   └── manifest.json     # 插件清单
├── docs/                 # 开发文档
├── dist/                 # 构建输出
├── build.js              # 开发构建脚本
├── rollup.config.js      # Rollup 配置
├── deploy.sh             # 部署脚本
└── release.sh            # 发布脚本
```

## 🛠️ 开发指南

### 添加新的图表渲染器

1. 安装图表库依赖
2. 在 `src/main.ts` 中注册渲染器
3. 实现渲染逻辑
4. 更新设置选项

详细开发文档请参考 `docs/` 目录。

## 📚 重要文档

- [插件移植与架构指南](docs/插件移植与架构指南.md)
- [设置面板开发指南](docs/设置面板开发指南.md)
- [组件解耦与API交互重构指南](docs/组件解耦与API交互重构指南.md)
- [Typora 插件 macOS 开发与调试实践报告](docs/Typora%20插件%20macOS%20开发与调试实践报告.md)
- [GitHub自动化发布排错指南](docs/GitHub自动化发布排错指南.md)
- [版本发布与标签管理指南](docs/版本发布与标签管理指南.md)

## 🔧 技术栈

- **TypeScript** - 类型安全的 JavaScript
- **Rollup** - 模块打包工具
- **@typora-community-plugin/core** - Typora 插件核心库

## 📝 开发状态

当前版本：`0.1.0`

- [x] 项目框架搭建
- [ ] ECharts 渲染器
- [ ] Chart.js 渲染器
- [ ] Mermaid 渲染器
- [ ] 其他图表渲染器

## 📄 许可证

MIT License

## 👤 作者

util6

## 🔗 相关链接

- [Typora Community Plugin](https://github.com/typora-community-plugin)
- [图表功能迁移指南](../docs/图表功能迁移指南.md)
