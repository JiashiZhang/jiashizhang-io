# jiashizhang.io 本地开发与部署手册

> 写给一段时间后回来、已经忘了怎么弄的自己。2026-12 根据仓库实际内容整理。

## 1. 这个项目是什么

| 项目 | 内容 |
|---|---|
| 框架 | [Astro](https://astro.build) 5.16（纯静态站，`astro build` 输出到 `dist/`） |
| 样式 | Tailwind CSS 3 + DaisyUI 4 + `@tailwindcss/typography` |
| 模板 | [Astrofy](https://github.com/manuelernestog/astrofy)（页脚里还留着 “Astrofy Template” 链接） |
| 代码仓库 | `github.com/JiashiZhang/jiashizhang-io`，主分支 `main` |
| 托管 | AWS Amplify Hosting，连 GitHub `main` 分支，推送即自动构建发布 |
| 域名 | `jiashizhang.io`（写在 `astro.config.mjs` 的 `site` 里，用于 sitemap/RSS） |
| 包管理 | **npm**（Amplify 用 `npm ci`）。仓库里另有一个 `pnpm-lock.yaml`，是历史遗留，可以删掉 |

历史提交：`Initial commit from Astro`（模板）→ `Initial commit: My personal site setup` → `Fix: Switch to npm` → `Fix: Add amplify.yml to override build settings` → `io init`（改个人信息）→ PR #1 `developement` 分支 `Update profile` 合进 `main`。

## 2. 本地开发

### 2.1 环境要求

- Node.js：`18.20.8`、`^20.3.0` 或 `>=22`（推荐 22 LTS）。`node -v` 检查。
- npm ≥ 9.6.5
- Git

### 2.2 第一次拉代码

```bash
cd ~/WebstormProjects            # 或你想放的位置
git clone https://github.com/JiashiZhang/jiashizhang-io.git jiashizhang-io-2026
cd jiashizhang-io-2026
npm ci                           # 按 package-lock.json 精确安装（和 Amplify 一致）
```

### 2.3 常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 本地开发服务器，默认 http://localhost:4321 ，改文件自动刷新 |
| `npm run build` | 生产构建，输出 `dist/`（Amplify 跑的就是这个） |
| `npm run preview` | 本地预览 `dist/` 的构建结果，上线前最后检查 |

**上线前务必本地 `npm run build` 一次**，能过再推送，否则 Amplify 构建会失败。

### 2.4 改什么文件

| 想改的东西 | 文件 |
|---|---|
| 网站标题、描述 | `src/config.ts` |
| 首页 | `src/pages/index.astro` |
| 简历 CV | `src/pages/cv.astro`（时间线组件 `src/components/cv/TimeLine.astro`） |
| 项目展示 | `src/pages/projects.astro` |
| 服务 | `src/pages/services.astro` |
| 左侧边栏 / 菜单 / 社交链接 | `src/components/SideBar.astro`、`SideBarMenu.astro`、`SideBarFooter.astro` |
| 页脚 | `src/components/Footer.astro` |
| 博客文章 | `src/content/blog/*.md`（新建一个 `.md` 就是一篇文章，字段见下） |
| 商店条目 | `src/content/store/*.md` |
| 图片（头像 `proflie.webp`、分享图等） | `public/` |
| 主题配色 | `tailwind.config.cjs`（DaisyUI 主题） |
| 站点域名 | `astro.config.mjs` 的 `site` |

博客文章头部格式（字段由 `src/content/config.ts` 校验）：

```markdown
---
title: "文章标题"
description: "一句话简介"
pubDate: "Dec 07 2026"
heroImage: "/post_img.webp"
tags: ["tag1"]
---

正文……
```

### 2.5 改完上线（推荐流程）

```bash
git checkout -b update-xxx
# ……修改……
npm run build                    # 本地确认能构建
git add -A && git commit -m "Update xxx"
git push -u origin update-xxx
# 在 GitHub 上开 PR 合进 main；合并后 Amplify 自动部署
```

图省事也可以直接在 `main` 上提交并 `git push`，效果一样：一推送到 `main` 就上线。

## 3. 云端：AWS Amplify Hosting

### 3.1 构建配置（仓库里的 `amplify.yml`）

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

仓库根目录有 `amplify.yml` 时，Amplify 会**优先用它**，覆盖控制台里的构建设置（当初 “Fix: Add amplify.yml to override build settings” 就是为这个）。

如果哪天 Amplify 构建报 Node 版本太低，在 `preBuild` 的 `npm ci` 前面加一行：

```yaml
        - nvm install 22 && nvm use 22
```

（或在控制台 *Hosting → Build settings → Build image settings* 里把 Node 版本设成 22。）

### 3.2 在 AWS 控制台确认现状（我这边看不到你的 AWS，下面是要核对的位置）

1. 登录 AWS 控制台 → 搜索 **Amplify** → 注意右上角 **Region**（应用在哪个区域就要切到哪个区域，常见是 `us-east-1` / `us-east-2`）。
2. 找到应用（大概率叫 `jiashizhang-io`）。
3. **Branches**：应该连着 GitHub 的 `main`，可以看到每次构建记录和日志。
4. **Hosting → Custom domains**：应显示 `jiashizhang.io`（和 `www.jiashizhang.io`）状态为 *Available*。
5. **Hosting → Rewrites and redirects**：静态站一般只需要 404 规则（见 3.4）。
6. 如果 GitHub 授权过期导致不自动构建：*App settings → Branch settings / Reconnect repository* 重新授权 GitHub App。

### 3.3 自定义域名

在 Amplify *Custom domains → Add domain* 里加 `jiashizhang.io`：

- **域名在 Route 53**：Amplify 会自动建好 DNS 记录和 SSL 证书，基本一键完成。
- **域名在别家（Namecheap / Cloudflare / GoDaddy 等）**：Amplify 会给出要添加的记录，到域名商后台添加：
  1. 一条 **CNAME 用于证书验证**（`_xxxx.jiashizhang.io` → `_yyyy.acm-validations.aws`），这条**不要删**，否则证书续期会失败；
  2. `www` 的 **CNAME** → `xxxx.cloudfront.net`；
  3. 根域名 `@`：用域名商的 **ALIAS / ANAME / CNAME flattening** 指向同一个 `xxxx.cloudfront.net`（Cloudflare 的话要把代理小云朵关成灰色 *DNS only*）。
- 证书由 Amplify 自动申请（ACM），生效通常几分钟到几小时。

不确定域名在哪家？去 Route 53 的 *Hosted zones* 看有没有 `jiashizhang.io`；没有的话查一下域名注册邮件或 `whois jiashizhang.io`。

### 3.4 404 页面

项目有 `src/pages/404.astro`，构建出 `dist/404.html`。Amplify 对静态站一般会自动用它；如果访问不存在的路径显示的是 Amplify 默认错误页，在 *Rewrites and redirects* 加一条：

| Source | Target | Type |
|---|---|---|
| `/<*>` | `/404.html` | `404 (Rewrite)` |

### 3.5 排查构建失败

- Amplify 控制台 → 应用 → 失败的那次构建 → 看 **Build** 阶段日志。
- 本地先跑 `npm ci && npm run build`，能复现的就在本地修。
- 常见原因：`package-lock.json` 和 `package.json` 不一致（本地重新 `npm install` 后提交 lock 文件）、Node 版本太低（见 3.1）。

## 4. 建议顺手清理的地方

- `public/robots.txt` 里的 sitemap 还是模板地址 `https://astrofy-template.netlify.app/sitemap-index.xml`，应改为 `https://jiashizhang.io/sitemap-index.xml`。
- 删除不用的 `pnpm-lock.yaml`，避免以后混用 npm / pnpm。
- 博客 `post1~3`、商店 `item1~3` 还是模板示例内容，可以换成自己的或删掉（对应菜单里也可以去掉）。
- 页脚 `Footer.astro` 的 “Astrofy Template” 链接按需保留或去掉（模板 MIT 协议，保留 `LICENSE` 即可）。
