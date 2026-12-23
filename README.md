# Personal New Tab - 个性化新标签页

一个简洁美观的 Chrome 新标签页扩展，支持自定义壁纸、多搜索引擎、AI 交互、热榜等功能。

## ✨ 功能特性

### 1. 壁纸系统
- 🖼️ **Bing 每日一图** - 自动获取 Bing 每日精美壁纸
- 📤 **自定义壁纸** - 支持上传本地图片作为背景
- 🎨 **毛玻璃效果** - 组件使用玻璃态设计，与壁纸完美融合

### 2. 智能搜索
- 🔍 **多搜索引擎** - 支持百度、Google、必应、DuckDuckGo
- 🤖 **AI 交互模式** - 一键切换 AI 模式，支持：
  - 通义千问 (Qwen)
  - Gemini
  - ChatGPT
  - Claude
  - Kimi
- ⚡ **快速切换** - 搜索框内直接切换搜索引擎或 AI 平台

### 3. 热榜资讯
- 🐙 **GitHub Trending** - 查看今日/本周/本月热门仓库
- 💡 **知乎热榜** - 实时获取知乎热门话题
- 💬 **V2EX 热议** - 获取 V2EX 社区热门讨论
- 🔄 **手动刷新** - 每个热榜都支持手动刷新获取最新数据
- 📖 **大字显示** - 热榜文字调大，更易阅读

### 4. 布局系统
- 📐 **网格布局** - 采用 CSS Grid 实现灵活的网格布局
- 🖱️ **拖拽调整** - 支持拖拽组件调整位置
- 📏 **自由缩放** - 支持调整组件大小（宽度和高度）
- 👁️ **显示控制** - 可自由开启/关闭不需要的组件
- ☁️ **云端同步** - 布局配置通过 Chrome 同步存储多端同步

### 5. 主题系统
- 🌓 **自动暗色模式** - 根据系统主题自动切换
- 🎨 **深浅主题** - 支持浅色和深色两种主题模式

### 6. 天气组件
- 📍 **详细位置** - 显示城市、省/市、国家完整信息
- 📅 **三日预报** - 查看未来三天天气趋势
- 🌡️ **详细数据** - 显示温度、湿度、风速

### 7. 导航栏
- 🔗 **自动图标** - 自动获取网站 favicon 图标
- 📐 **智能布局** - 每行5个自动换行，高度自适应
- 📚 **书签导入** - 支持从 Chrome 书签快速导入
- 💾 **持久保存** - 修改自动保存，永不丢失

### 8. 视觉效果
- 🫥 **透明设计** - 搜索框和导航栏默认透明，悬停显形
- 🎨 **毛玻璃效果** - 优雅的玻璃态设计风格
- 📏 **响应式布局** - 自适应不同屏幕尺寸

## 🚀 安装方法

### 方式一：从 GitHub Release 安装（推荐）

1. 访问 [Releases](../../releases) 页面
2. 下载最新的 `personal-newtab.zip` 文件
3. 解压到任意文件夹
4. 打开 Chrome，访问 `chrome://extensions/`
5. 开启右上角的「开发者模式」
6. 点击「加载已解压的扩展程序」
7. 选择解压后的文件夹

### 方式二：开发者模式安装（本地编译）

1. 克隆或下载本项目到本地
```bash
git clone https://github.com/your-username/personal-newtab.git
cd personal-newtab
```

2. 安装依赖
```bash
npm install
```

3. 构建扩展
```bash
npm run build
```

4. 在 Chrome 中加载扩展
   - 打开 Chrome，访问 `chrome://extensions/`
   - 开启右上角的「开发者模式」
   - 点击「加载已解压的扩展程序」
   - 选择项目中的 `dist` 文件夹

## 配置同步与旧版迁移

在编辑布局模式中选中组件，可通过“组件字号”单独调整文字大小（50%–200%），实时预览并保留标题、正文和辅助文字的比例。“恢复默认字号”返回 100%，点击“完成”后随布局保存并参与配置同步、备份；“取消”放弃本次修改。

时钟与天气为两个独立组件，可分别拖拽、调整尺寸和外观，或单独隐藏。旧版“时钟天气”布局会自动拆分并继承外观设置；天气保留动态背景，大字号下会自动换列，空间不足时可在卡片内滚动阅读。

扩展使用 manifest 公钥固定 ID：`elkbjgjhmajcjfijincfgfikepllokga`。从源码构建或解压 Release 加载，在不同机器、不同目录中都应保持此 ID。不要删除或重新生成 `manifest.json` 中的 `key`；它是公钥，可以随源码发布，不是 Cookie 或访问令牌。

跨设备同步需要在各台 Chrome 中登录同一 Google 账号、启用同步，并能连接 Chrome 同步服务。可在 `chrome://extensions` 对比 ID。布局、尺寸、透明度、导航、主题、基础设置和雪球自选股（含排序）使用同步存储；自定义壁纸仅保存在本地，可用右下角“配置备份与同步”导出、导入。天气位置在新设备重新设置。数据写入同步存储不代表服务器已完成同步；离线时 Chrome 会暂存。

打开的页面会监听同步变更。正在编辑布局或导航、预览主题时保留当前编辑；取消后采用最新同步内容，保存则以本次编辑为准。首次安装只显示默认配置，不主动上传默认导航或默认主题，以免抢先覆盖尚未同步下来的内容。

**从未固定 ID 的旧版本更新前，先备份配置，不要先卸载旧扩展。** 新旧 ID 的存储互相隔离，无法自动读取旧 ID 的数据：

1. 保持旧扩展的新标签页打开，在开发者工具 Console 中执行 [旧版配置导出脚本](public/export-legacy-config.js) 的完整内容。脚本只读取配置并下载 JSON，不修改旧数据。
2. 确认 JSON 文件已经下载，再加载带固定 ID 的新版扩展。
3. 打开右下角“配置备份与同步”，选择备份文件，检查待导入项后点击“导入并覆盖配置”。导入前会下载一份当前配置备份；写入失败会尝试回滚。
4. 确认布局、导航、自选股等恢复后，再自行停用旧扩展。保留 JSON 文件也可迁移至另一台机器。

备份不包含 Cookie、访问令牌、热榜缓存或浏览记录。Chrome 同步每个配置项最多约 8KB，总计约 100KB，`unlimitedStorage` 不会扩大同步配额。备份导入会提前检查单项大小，超限时不会开始写入。

参考：[Chrome 扩展固定 ID](https://developer.chrome.com/docs/extensions/reference/manifest/key)、[Chrome 存储与同步](https://developer.chrome.com/docs/extensions/reference/api/storage)。

## 🤖 自动构建流程

本项目已配置 GitHub Actions 自动构建流水线：

- **触发条件**：
  - 每次推送到 `main` 或 `master` 分支
  - 每次 Pull Request 到 `main` 或 `master` 分支
  - 手动触发（workflow_dispatch）

- **构建流程**：
  1. 检出代码
  2. 设置 Node.js 环境
  3. 安装依赖
  4. 编译扩展
  5. 打包为 zip 文件
  6. 上传构建产物
  7. 自动创建 Release（仅 push 到 main 分支时）

- **获取构建产物**：
  - 每次构建完成后，可在 Actions 页面的 Artifacts 中下载
  - Release 页面会自动发布最新版本

## 🛠️ 开发指南

### 技术栈
- **框架**: Vue 3 + TypeScript
- **构建**: Vite + CRXJS
- **状态管理**: Pinia
- **样式**: TailwindCSS
- **国际化**: Vue I18n

### 项目结构
```
personal-newtab/
├── src/
│   ├── api/           # API 接口
│   ├── assets/        # 静态资源
│   ├── components/    # Vue 组件
│   ├── i18n/         # 国际化配置
│   ├── newtab/       # 新标签页入口
│   ├── stores/       # Pinia Store
│   ├── types/        # TypeScript 类型
│   └── utils/        # 工具函数
├── public/           # 公共资源
├── manifest.json     # 扩展配置
└── vite.config.ts    # Vite 配置
```

### 常用命令
```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 代码检查
npm run lint

# 类型检查
npm run typecheck
```

## 📱 使用说明

### 首次使用
1. 安装扩展后，打开新标签页即可看到新界面
2. 默认显示 Bing 每日一图作为背景
3. 搜索框默认使用百度搜索引擎

### 自定义壁纸
1. 点击右上角的设置图标
2. 选择「自定义壁纸」
3. 点击「上传图片」选择本地图片
4. 支持随时切换回「Bing 每日一图」

### 使用 AI 模式
1. 在搜索框上方点击「AI 模式」按钮
2. 输入你的问题
3. 选择要使用的 AI 平台（通义千问、ChatGPT 等）
4. 按回车键会自动跳转到对应的 AI 网站并预填充问题

### 调整布局
1. 点击左下角的「编辑布局」按钮
2. 在底部面板中可以：
   - 点击组件名称显示/隐藏组件
   - 拖拽组件左上角的把手移动位置
   - 拖拽组件右下角的把手调整大小
3. 点击「保存布局」保存更改
4. 点击「重置布局」恢复默认布局

### 刷新热榜
每个热榜组件（GitHub、知乎、V2EX）右上角都有刷新按钮，点击可立即获取最新数据。

### 设置天气位置
1. 点击天气组件
2. 选择「自动获取当前位置」或搜索城市
3. 即可显示当地天气和三日预报

### 管理导航链接
1. 鼠标悬停导航栏，点击「编辑导航」按钮
2. 可添加、删除、修改导航链接
3. 支持从 Chrome 书签导入常用网站
4. 点击「保存」后自动持久化

## ⚙️ 配置说明

扩展使用 Chrome Storage API 存储配置：

- **settings** - 存储在 `chrome.storage.sync`
  - 壁纸类型和自定义壁纸数据
  - 默认搜索引擎
  - 语言设置
  - 显示选项（时钟、日期）

- **layout** - 存储在 `chrome.storage.sync`
  - 组件位置和大小
  - 组件显示/隐藏状态
  - 网格配置

- **缓存数据** - 存储在 `chrome.storage.local`
  - Bing 壁纸（每日缓存）
  - 热榜数据（按策略缓存）

## 📝 更新日志

查看完整更新日志：[CHANGELOG.md](./CHANGELOG.md)

### v1.1.0 (2026-02-12)
- ✨ 天气组件显示三日预报和详细位置
- 🔗 导航栏自动获取网站图标，支持书签导入
- 💾 修复导航数据保存问题
- 🤖 配置 GitHub Actions 自动构建

### v1.0.0 (2026-02-10)
- ✨ 初始版本发布
- 🖼️ 支持 Bing 每日一图和自定义壁纸
- 🔍 支持多搜索引擎和 AI 交互
- 📊 集成 GitHub、知乎、V2EX 热榜
- 📐 支持网格布局和拖拽调整
- 🌓 支持自动暗色模式

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 🙏 致谢

- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [TailwindCSS](https://tailwindcss.com/) - 实用优先的 CSS 框架
- [Pinia](https://pinia.vuejs.org/) - Vue 的状态管理库
- [CRXJS](https://crxjs.dev/) - Chrome 扩展开发工具
