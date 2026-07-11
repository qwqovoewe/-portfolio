# AGENTS.md

## 项目定位

这是一个基于 Astro 6 + Tailwind CSS 4 的个人作品集静态站点，部署到 GitHub Pages，线上路径为 `/-portfolio`。核心目标不是堆功能，而是用克制的交互、清晰的信息结构和稳定的构建流程呈现项目经历、文章、技术栈与 Life in Weeks。

## 工作原则

- 保持单一事实源：项目、文章、个人资料优先维护在 `src/data/content.ts`，生活记录优先通过 `scripts/life-cli.mjs` 写入 `src/data/lifeRecords.ts`。
- 保持现有视觉语言：深色优先、紫色强调、卡片式布局、轻量动效。新增页面或组件不要引入突兀的视觉系统。
- 交互先保证可用，再保证有趣：Atropos、光晕、粒子等动效不能破坏链接、按钮、键盘焦点和移动端可用性。
- 少加依赖：能用 Astro 官方工具、Node 标准库和现有依赖解决的，不引入新包。
- 小步提交：改 UI、数据、构建门禁时尽量分层处理，避免把内容更新和基础设施改动混在一起。

## 常用命令

```bash
nvm use
npm install
npm run dev
npm run hooks:install
npm run lint
npm run build
npm run verify
```

## 质量门禁

- `npm run lint`：运行 Astro/TypeScript 静态检查，再运行项目自定义数据与配置检查。
- `npm run build`：生成静态站点，验证页面路由与资源打包。
- `npm run verify`：本地合并门禁，等价于 `lint + build`。
- `.githooks/pre-commit`：本地 commit 前自动执行 `npm run lint`，通过 `npm run hooks:install` 或 `npm install` 后的 `prepare` 绑定。

所有进入主分支或部署流程的改动都应至少通过 `npm run verify`。

## 数据约束

- `projects[].slug` 必须唯一，并且只能使用小写字母、数字和短横线。
- 内部文章链接必须对应 `src/pages/blog/*.md` 或 `public/wechat/*.html` 中存在的文件。
- Life 记录的 `id` 必须唯一，`date` 必须是合法的 `YYYY-MM-DD`。
- Life 媒体路径应以 `/` 开头，并指向 `public/` 下真实存在的文件。

## 动效约束

- 首页 Hero、项目卡片、文章卡片、技术栈卡片允许使用 Atropos 3D 悬停效果。
- 任何 hover 位移或 3D 变换都必须保留点击兜底，避免视觉位置和点击热区错位。
- 移动端或 `prefers-reduced-motion` 用户不能被强制承受高耗能动效。

## CI 约定

GitHub Actions 使用 `.nvmrc` 中的 Node 版本，并在部署前执行：

```bash
npm run lint
npm run build
```

如果 CI 失败，优先修复门禁暴露的问题，不要通过降低检查强度绕过。
