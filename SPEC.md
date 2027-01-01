# vincejiang.com — 部署与维护规范(SPEC)

> 这份文档是「权威说明」。任何人(或 agent)想发文章、加 demo、或排障,**先读这一份**。
> 改了部署逻辑(Dockerfile / workflow / nginx 配置 / 生成器),**必须同步更新本文件**。

---

## 1. 这是什么

`vincejiang.com` 是 Vince(小蒋)的个人站,三块内容:
- **Blog**(`/blog/`):md 写就的博客杂谈与技术笔记;
- **Gallery**(`/gallery/`):交互式 demo / 实验的作品集索引(status-ai、HiFi 笔记、Pretext 字符游戏等);
- **门户首页**(`/`):汇聚 Blog 最新、Gallery、以及六个香港高校「非官方」野史站的入口。

- 仓库:`github.com/VincentJiang06/vincejiang-demo`(**public**)。push 用 SSH 别名 `github-vincent`;git 提交身份 `Vince Jiang <realvincentjiang@gmail.com>`。
- 线上:`https://vincejiang.com` 和 `https://www.vincejiang.com`。
- **构建方式**:仓库存 **md 源 + 模板 + 生成器**;镜像构建时由 `tools/build-site.mjs` 编译成纯静态站。没有后端、没有数据库(唯一例外见 §11 的 status-ai)。

托管在自有服务器(Vultr 东京)上,经 **Cloudflare Tunnel** 对外。和该机其他 6 个站共用基础设施:`cloudflared 隧道 → Traefik 反代 → 每站一个 Docker 容器`。

---

## 2. 怎么发一篇博客文章(TL;DR)

**三步:**
1. 在 `posts/` 放一个 md,比如 `posts/my-post.md`(带图就建目录 `posts/my-post/index.md` + 同目录放图);
2. 写好 frontmatter(至少 `title`);
3. `git commit`,**commit message 以「发布」开头**(如 `发布：我的新文`),`git push`。

公网验收通过后，可在 `https://vincejiang.com/blog/my-post/` 阅读文章。首页最新列表、Blog 索引、RSS 和 sitemap 随同一版本更新。

**发布判定(关键)**:一篇 md「已发布」⟺ git 历史里存在任一触碰过它的 commit,其 message 命中**发布标记**:
- **某行以「发布」开头**,后接空格/冒号/行尾 —— 如 `发布：标题`、`发布: title`、`发布 xxx`;或
- **方括号标记** `[发布]` / `[publish]` / `【发布】`(可在任意位置,如 `feat: xxx [publish]`)。
- ⚠️ **仅在句中提到「发布」二字不算**(如「修复发布流程」「还没发布」「无发布词」)——必须是行首发布标记或方括号标记,避免把草稿误发。
- commit 没命中标记 → 文件在仓库里但**不上线**(草稿);之后任一命中标记、且触碰该文件的 commit 即让它上线;
- frontmatter 写 `draft: true` → 强制隐藏(优先级最高,压过发布标记);
- 这套判定由 CI 的 `tools/gen-manifest.mjs` 读 git 历史算出,**无状态、无机器人回写**。

**frontmatter 字段**:
```yaml
---
title: 必填
description: 建议填;缺省时取正文首段前 ~120 字
tags: [可选]
date: 2026-07-03      # 可选;缺省 = 首次「发布」commit 的日期(真实,禁虚刷)
updated: 2026-07-05   # 可选;缺省 = 最后一次「发布」commit 的日期
draft: true           # 可选;强制隐藏
cover: cover.png      # 可选;带图目录文章的封面(相对本文件目录)
---
```
- slug = 文件名 / 目录名(kebab-case)。**发布后别改名**(URL 会变);非改不可就在 `docker/site.conf` 加 301。

### 2.1 论文格式(`layout: paper`)
frontmatter 写 `layout: paper` → 用论文模板渲染:A4 排版、左侧大纲、连续分页、三线表、题注编号、打印即规范 A4 稿。**完整写法见 `templates/PAPER-SPEC.md`**(权威)。渲染器 `tools/paper.mjs` + 零依赖图表/结构图/脑图引擎 `tools/paper-charts.mjs`,骨架/样式/脚本 `templates/paper.{html,css,js}`。

### 2.2 分组(子目录即 URL 前缀)
`posts/<group>/<slug>.md` → `/blog/<group>/<slug>/`;根目录 `posts/<slug>.md` 仍是 `/blog/<slug>/`(不变)。例:`posts/pension-demo/paper-1.md` → `/blog/pension-demo/paper-1/`。

### 2.3 双语(中英,双 URL + 顶部切换)
中文主文件 `<slug>.md` + 英文译文 `<slug>.en.md`(同目录兄弟,`lang: en`,只需 title/description/正文)。生成中文主页 + `/en/` 英文子页;**首页 / Blog 索引 / RSS 只收中文主页,英文页不重复出现**;两页互挂 hreflang(x-default→中)、顶部「中/EN」切换。论文的双语元数据(`title_en/abstract_en/keywords_en`)统一放中文 `paper:` 里(单一数据源)。

### 2.4 Research collections
`site.config.json` 的 `collections` 加一条正文 collection(`key`=子目录名,`order`=slug 顺序,`layout:paper` 用论文格式)→ 自动生成落地页 `/blog/<key>/`(编号清单)+ 每篇「上/下篇」串联导航。

若有 revision / 评述 / 复盘,再加一条 revision collection,并用 `revisionOf` 指回正文 collection;正文 collection 可用 `revisedBy` 指向 revision collection。`/research/` 会按「正文 + Revision」自动成对展示,header 的 Research 入口只指向 `/research/`,不 hardcode 到某个具体 collection。Blog 索引只列散篇,不列 Research collections。

---

## 3. 怎么加一个 demo(老工作流,不变)

1. 在**仓库根目录**建一个文件夹,如 `my-demo/`,里面至少放一个 `index.html`(可带 js/css/图片,全静态);
2. 生成器会**原样收录**根目录下的内容文件夹(除基础设施/元文件外);
3. `git commit && git push`。发布通过公网验收后，访问 `https://vincejiang.com/my-demo/`。
4. 想让它出现在 Gallery / 首页,往 `site.config.json` 的 `gallery` 数组加一条 —— 至少 `key`(截图文件名,一般=文件夹名)、`title`、`href`、`date`(上线日=该目录 git 首次提交,禁虚刷)、`desc`;然后跑一遍截图管线(见 §3.2)生成卡片截图与主色相。

干净 URL:`/my-demo` 自动找 `/my-demo/index.html`;`/foo` 找 `/foo.html`。

**嵌套在 Gallery 下的 demo**:也可以把 demo 放在 `gallery/<name>/` 里,地址即 `/gallery/<name>/`(如 `gallery/paletter/` → `/gallery/paletter/`)。`gallery/` 自身在构建时被视作资源目录原样拷贝,生成器随后再写入 Gallery 索引页 `gallery/index.html`,两者共存不冲突(见 build-site.mjs 的 `ASSET_DIRS`)。

### 3.1 demo 的源料怎么存(以 reactor-study 为例)

根目录下的内容文件夹是**产物**。如果某个 demo 是由生成器编译出来的,源料要单独存,并且**必须加进 `tools/build-site.mjs` 的 `COPY_EXCLUDE`** —— 否则 `--check` 会因为「内容目录缺 index.html」直接失败。

`reactor-study/`(产物,现挂在子域 `reactor.vincejiang.com`) ← 原则上由 `reactor-study-src/site`(零框架静态生成器)编译。

> ### ⚠️ 当前产物领先于源码,别直接重建
>
> 迁子域(`fbbc43d`)与 v2 视觉重做(`691675b`)这两轮改动是**直接改在 `reactor-study/` 产物上**的,没有回流到 `reactor-study-src/site`。差异实测:`index.html` 133 行、`modules/tree.js` 257 行、`theme/led.css` 100 行、`theme/tokens.css` 24 行不同,且产物里的 `modules/tree-data.js`(606 行)在源码里**根本不存在**。
>
> 也就是说,**现在跑一遍生成器再覆盖过去,会把 v2 打回 v1**。要么先把 v2 的改动反向合进 `reactor-study-src/site` 再重建,要么继续手改产物 —— 但别在没合并前用下面的命令。
>
> 另注:产物现在用的是扁平的 `?v=r2` 而非生成器打的内容哈希;两者语义不同(内容哈希是改了才变,`r2` 是人工版本号)。

源码回流对齐后,子域下的正确构建方式(BASE 留空 = 站根,不是子路径):

```bash
cd reactor-study-src/site
SITE=https://reactor.vincejiang.com node build.mjs
rsync -a --delete dist/ ../../reactor-study/
```

`BASE` 只在挂子路径时才需要(会给内部链接加前缀并写入 `<html data-base>` 供前端运行时拼 URL);`SITE` 定 canonical/sitemap;构建末尾给 `theme/*.css` 与 `modules/*.js` 的引用打 `?v=<内容哈希>`。nginx 侧的子域 server 块与主站 `/reactor-study/` → 子域的 301 见 `docker/site.conf`。

`reactor-study-src/` 里还有 `research/`(14 份专题报告 + 7 份深化报告 + 64 份原始搜索转储)、`experiments/`(5 个可复现实验)、`course/`(课程策划与文风契约)。**不含论文 PDF 与全文转录**——受版权保护,取回信息见 `reactor-study-src/papers/SOURCES.md`。

### 3.2 色条卡与主色相(2026-08 版式)

首页/Gallery/Blog/Research 的列表统一为**两列色条卡**(`.proj`):顶部一条色相条(6px;主打卡 10px+站色染层)+
标题圆点/hover 描边同色;简介裁 3 行保证卡片尺寸相近。**卡上不展示截图**(截取不全、字形等呈现问题一刀切),
但色相仍来自各站首屏截图的主色提取:

- **gallery 项**:`./tools/shots.sh <key>` 截图(存本地 `assets/shots/`,**已 gitignore 不入库不上站**)并把提取的
  `hue` 写回 `site.config.json`;`hueManual` 人工覆盖优先;近单色站 `hue:null` = 中性灰卡。渲染层另有色相防撞
  (spreadHues 保序聚簇,相邻 ≥18°)。截图容器的中文字体/预操作等细节见 shots.sh/shots.mjs 头注释。
- **blog 散篇**:slug 确定性哈希 → hue(稳定标识色,无需配置)。
- **research/collection**:固定语义色 —— 论文 245 靛 / Revision 32 琥珀。
- **友链 wildSites**:手选反官色 hue(shots 只记录提取值绝不覆盖),纸皮石纹理卡,三列。

**列表工具栏**:/gallery/ 与 /blog/ 共用 `listTools()` + `LIST_TOOLS_SCRIPT`(约定 `#tool-grid` 直接子元素含
`.t` 与 `<time datetime>`;`data-unit` 计数单位;筛选 chips 仅 gallery 有)。全站圆角已统一缩小(--radius 8px,
局部 4~10px),偏长方形调性。

### 3.3 背景 = 纯色(2026-08-04 终版裁决)

生成器页面的背景就是 body 的 `--page`:**亮=纯白 `#ffffff`,暗=纯黑 `#000000`**。没有背景层、没有背景
SVG、没有背景脚本 —— 层次全靠卡片的毛玻璃与色条承担。

背景裁决链(全部试过并被否):纯色 → 静态海浪 → 粒子堆砌(「太少没意思」)→ 流场丝线(「乱/拖尾」)→
星尘流星(「更奇怪了」)→ 等高线(「太丑」)→ 点状晕团渐变 → 人工 S 弯色带 → 等高线路径色带 →
**回到纯色(现行)**。相关资源与生成器(`gen-waves.mjs`/`gen-topo.mjs`/`gen-bg.mjs`、`bg-*.svg`)均已删除。
**别再给这个站提背景图形/动画方案**;真要改先问,行为测试里有「无背景层/无背景资源」的硬断言挡着。

另:全站交互规范 —— **hover 一律不位移、不改字色**(2026-08-04 用户两次裁决;紫色 --link 是旧链接色,
不作主题强调用),指示 = 色相描边光环 + 色条提亮;标签 chip 统一 flat 化(.tag inline-flex),**chip 内禁用
emoji**(排版不稳,星形用 CSS ::before 画)。

---

### 3.4 公开作品入口与下线路径

`site.config.json.gallery` 登记每件作品的正式入口，首页、可搜索的 Gallery 及 `llms.txt` 共用。GENA2122 课程作品页链接到演示和期末展览。Netstall 使用无尾斜杠的支持地址。Dots、Reactor、CUHK Schedule 与迁到非官方中大的「慢科研」统计使用各自的规范域名，各域维护自己的 sitemap。

生产环境通过挂载的 nginx 启动配置对 `/S16-prediction`、`/sound_dashboard` 及其子路径返回 410。`tools/seo.mjs` 记录这两个下线路径，构建时从主站 sitemap 排除，静态审计也将指向它们的链接计为断链。声音仪表盘仍可在本地构建。

## 4. 目录结构

```
posts/            # 博客 md 源:posts/<slug>.md、posts/<slug>/index.md+图,或 posts/<group>/<slug>.md 分组;<slug>.en.md 为英文译版
templates/        # base.html + site.css(博客)+ paper.{html,css,js}(论文模板)+ PAPER-SPEC.md(论文写法规范)
tools/            # 生成器 —— build-site.mjs / paper.mjs / paper-charts.mjs / gen-manifest.mjs / audit.mjs
assets/           # 纯静态资源(mosaic.svg 纸皮石瓦纹、og.png、beacon.js),原样收录;shots/ 是本地取色产物(gitignore,构建时剔除)
release/          # 论文源内容暂存(不对外发布)
reactor-study-src/# /reactor-study/ 那个 demo 的源料:研究报告、实验脚本、课程策划、站点生成器源码。
                  # 只存仓库供后续开发,不对外发布(产物是 reactor-study/)。见 §3.1
site.config.json  # 首页 / gallery / 友链(wildSites) / Research collections 的单一数据源
<demo>/           # 各 demo 文件夹(status-ai / vince-hifi-notes …),原样收录
docker/           # nginx 配置(site.conf + snippets/security-headers.conf)
Dockerfile        # 多阶段:node 编译 → nginx 发布
.github/workflows/# deploy.yml（检查、镜像、部署、公网验收）和 audit.yml（手动审计）
```
**生成物**(不入库,构建时产出):`index.html`、`/blog/**`、`/research/`、`/gallery/`、`sitemap.xml`、`llms.txt`、`posts-manifest.json`、`release-version.json`。

**不对外发布**(生成器的 COPY_EXCLUDE + .dockerignore 挡掉):`docker/ tools/ templates/ posts/ release/ reactor-study-src/ site.config.json .github/ .git SPEC.md README.md node_modules posts-manifest.json`。`assets/` 属例外:原样收录(供 `/assets/mosaic.svg` 等),但不要求 index.html。

---

## 5. 端到端架构

```
浏览器 ──HTTPS──▶ Cloudflare 边缘(终止 TLS)
                    │ Public Hostname: vincejiang.com / www → 隧道
                    ▼
     Cloudflare Tunnel(出站长连,服务器零入站端口)
                    │
                    ▼
  服务器: cloudflared(systemd) ──http://localhost:8080──▶ Traefik 容器
                    │ HostRegexp(^(.+\.)?vincejiang\.com$)
                    ▼
     svc-vincejiang 容器(nginx:alpine,发布编译产物,听 :80)
```
- HTTPS 由 CF 边缘提供,容器内只有明文 :80;源站强制 HTTPS 由 Traefik 的 XFP 跳转路由处理。
- **镜像**:`ghcr.io/vincentjiang06/vincejiang-demo`;部署的 tag 是**触发该次构建的 git sha**(见 §6)。

---

## 6. CI/CD 细节

工作流位于 `.github/workflows/deploy.yml`。面向 `main` 的 PR 在 GitHub 托管环境执行只读检查。推送或手工发布 `main` 时，还会运行镜像构建、生产部署及独立的公网验收。

| 阶段 | 运行位置 | 通过条件 |
|---|---|---|
| 检查 | GitHub 托管 | 根据 Git 历史生成清单，运行内容与回归检查，构建静态站点，通过本机 HTTP 服务读取本次提交的页面和版本。 |
| 镜像 | GitHub 托管 | 向 GHCR 发布静态站和 Dots 反馈服务的镜像。生产部署使用可追溯到提交的版本标签。 |
| 部署 | 生产服务器 self-hosted runner | 串行调用平台的 `deploy-pinned.sh` 更新静态站和反馈服务，逐项检查健康状态。 |
| 公网验收 | GitHub 托管 | 从 `https://vincejiang.com` 读取 `/release-version.json`、首页及总目录的版本，并验证主要阅读入口、站点地图与 `llms.txt`。任一检查持续失败，发布记录标为失败。 |

只有推送镜像的作业需要 `packages: write`。主分支发布按次序执行。镜像构建前和服务器部署前均读取远端 main 最新 SHA，已被后续提交取代的运行记录为 `superseded`，跳过后续发布。应用的静态镜像和反馈镜像可通过 Actions 记录对应到 Git 提交。线上版本端点返回 `{"revision":"<40 位 Git SHA>"}` 并发送 `Cache-Control: no-store`。

平台脚本按服务执行拉取、替换及健康检查，在该服务健康检查失败时回滚其版本。两个服务依次更新，第二项失败时第一项可能已成功。发布后的公网检查独立运行，失败时须检查 Actions 日志、线上版本及两项服务状态，再决定重试或回滚。

---

## 7. 回滚

在服务器上:
```bash
cd /home/vince/platform
./deploy-pinned.sh svc-vincejiang <旧-git-sha>     # 部署任意历史 sha;过不了健康门会自动再退回
grep VINCEJIANG_TAG .env                            # 看当前部署的是哪个 sha
```
GHCR 保留每个 sha 的镜像,`<旧-git-sha>` 用要回退到的那次 commit 的完整 sha。

---

## 8. 手动 SEO/GEO 审计(不阻塞日常构建)

- 线上触发:仓库 **Actions → seo-geo-audit → Run workflow**(`.github/workflows/audit.yml`);审计摘要可以在作业页阅读，Markdown 全文及 JSON 明细可从 `seo-geo-audit` 附件下载。**只审计不部署**。
- 本地等价:`cd tools && node audit.mjs`(或 `--out report.md`)。
- 审计按主站、Dots、Reactor 三个实际主机根目录解析 canonical、相对链接和 sitemap；noindex 跳转页与 HTML 片段不参加内容页统计。核心项为 title / description / canonical / lang、JSON-LD 可解析及站内断链；h1、viewport、图片 alt 与社交卡片单列建议，不冒充排名硬要求。忽略 script/style 内的模板字符串；status-ai/api 是已知独立服务。报告不阻塞部署；构建失败会返回非零。可加 `--json /tmp/audit.json` 供比较，实际爬虫访问仍需线上及站长工具验证。

---

## 9. 排障

| 症状 | 多半是 | 怎么查 / 修 |
|------|--------|-------------|
| push 了但网站没变 | check/image job 失败,或 runner 没在线 | 仓库 Actions 页看红在哪一 job;服务器 `pgrep -f Runner.Listener` 看 runner |
| `deploy` job 红、线上仍是旧版 | 健康门没过,已自动回滚(符合预期) | 看 Actions 里 deploy-pinned 的输出;多半是新构建内容坏了 |
| 文章 push 了不显示 | commit 没写「发布」,或 `draft: true` | 补一次带「发布」的 commit 碰该文件;去掉 draft |
| `pull access denied` | GHCR 包非 public | 把 `vincejiang-demo` 包设 public |
| 返回 404(Traefik 纯文本) | 容器没起来 / 路由不匹配 | `docker ps` 看 svc-vincejiang;compose HostRegexp |
| 改内容浏览器还是旧的 | 缓存 | HTML 是 no-cache,一般刷新即可;静态资源缓存一周,改 `?v=N` |

**手动兜底部署**(runner 挂了时):`cd /home/vince/platform && ./deploy-pinned.sh svc-vincejiang latest`

---

## 10. self-hosted runner

在服务器 `~/actions-runner`,labels `self-hosted,vincejiang`,注册到本仓库(注册见该目录 `config.sh`)。

**常驻方式(现状)**:cron 看门狗 `~/actions-runner/keepalive.sh` —— `@reboot` + 每分钟一次,runner 进程不在就(重新)拉起,flock 防并发双启。开机自启 + 崩溃自恢复,不需要 root。
> 若日后想换成「官方 systemd 系统服务」(需 root):`sudo ./svc.sh install vince && sudo ./svc.sh start`,装好后**要删掉 crontab 里的 keepalive 两行**,否则会和 systemd 抢着起 runner(双 runner)。

---

## 11. `/status-ai` —— 特殊:依赖服务器侧后端 + 开放接口

`/status-ai/`(本仓库 `status-ai/index.html`)是纯静态前端,数据来自一个**不在本仓库**的后端 `svc-status`(在服务器 `UniWild/platform`),因为翻译要用 DeepSeek API、密钥绝不能进前端/public 仓库。

- **前端**:`fetch('/status-ai/api')` 渲染;换图标/静态文件要 bump `?v=N`(边缘缓存一周);改 HTML 即时生效。
- **后端**:`platform/status-svc/server.mjs`(容器 `svc-status`),拉 OpenAI/Anthropic 官方 Statuspage + DeepSeek 写中文解说,按内容 hash 缓存。改后端:服务器 `cd platform && docker compose up -d --build svc-status`。
- **路由**:Traefik 把 `vincejiang.com/status-ai/api` 高优先级指到该容器(**必须精确到 `/api`**,否则会劫持静态页)。
- **红线**:`/status-ai/api` 路径动不得;`DEEPSEEK_API_KEY` 只在 `platform/.env`,不进任何仓库/前端。
- **开放接口**:`GET https://vincejiang.com/status-ai/api` —— 只读、开放 CORS、`schema: vincejiang.status/1`。

> 想加别的「需密钥/需服务器侧抓取」的页面,照此模式:前端放本仓库,后端放 platform 用 `/xxx/api` 路由,密钥进 `platform/.env`。

---

## 12. SEO/GEO 基建(长在模板/生成器里,零维护)

生成器保证每页 MUST:`<title> · Vince Jiang`、自指 canonical、meta description、OG 四件套 + twitter card、`<html lang>`、viewport、单 h1。JSON-LD 单一来源在 build-site.mjs / paper.mjs(禁手写内嵌):首页 `WebSite`+`Person`;博客文章 `BlogPosting`+`BreadcrumbList`;论文 `ScholarlyArticle`(摘要/关键词/`about`/`genre`/`isPartOf` Research collection + `workTranslation`↔`translationOfWork` 中英互链)+`BreadcrumbList`;Research 索引 `CollectionPage`;Research collection 落地页 `CollectionPage`+`CreativeWorkSeries`(`hasPart` 含各篇摘要)。日期一律真实 git 日期。
可抓取内容：每篇文章的 Markdown 副本、RSS 和 sitemap 保留；`llms.txt` 只是现有目录，没有已证实的排名增益。GEO 遵循 [Google AI features](https://developers.google.com/search/docs/appearance/ai-features) 的普通 SEO 原则：正文可读取、内部链接可发现、结构化数据与可见内容相符，不保证进入 AI 回答；无需额外 AI 文件或专用 schema。[OpenAI crawlers](https://developers.openai.com/api/docs/bots) 将 OAI-SearchBot 搜索与 GPTBot 训练分开控制，本次不改变训练偏好或 CDN 策略。

构建先生成 Study 再扫描 sitemap，避免遗漏课程页面；URL 使用绝对编码形式并 XML 转义。Study 的 lastmod 来自 `tools/study-content/<key>.md` 的 Git 修改日期，未知日期省略。静态作品由 `tools/static-seo.mjs` 在产物中补齐缺失标题、简介、canonical 和基本分享字段：仅使用已有可见标题、段落或 Gallery 介绍，保留独立版式和已有 metadata。noindex 重定向页保留。JSON-LD 中的 `<` 转义，防止内容截断 script。

---

## 13. 本地预览

```bash
cd tools && npm ci
node build-site.mjs --out ../site      # 编译到 ../site(无 manifest 时:所有非 draft 视为已发布)
python3 -m http.server -d ../site 8000 # 访问 http://localhost:8000

# 或完整跑容器(连 nginx 配置一起验):
docker build -t svc-vincejiang . && docker run --rm -p 8080:80 svc-vincejiang
curl -s localhost:8080/health          # → ok
```

## 14. groks

- 独立公开子域 `https://dots.vincejiang.com`；静态源 `dots/` 随当前网站镜像发布，nginx 专用 server root。已有 wildcard Tunnel/Traefik 已可到达，无需新 DNS/隧道/凭证。
- 旧浏览器若把上线前根路径的 301 缓存为跳主站，可打开 `https://dots.vincejiang.com/refresh`：此专用入口发送 `Clear-Site-Data: "cache"` 与 no-store，再 302 到已确认可访问的 `/index.html`。只请求清当前 HTTPS origin 的缓存，不清 Cookie/DOM storage；不支持该头的浏览器仍可使用 `/index.html` 或带版本参数的入口。不得用全站 Cookie 清理或改无关 Cloudflare 规则解决。
- 公开名称是 groks.。字标是紧排重体 `groks` 加蓝色句点，页眉、页脚和静态期次同一处理：`.brand{font-size:29px;font-weight:800;letter-spacing:-1.7px}`，`.brand-dot{color:#2858e8}`。不换成通用锁形标志。
- 标记是 `dots/groks.svg`：约 45px，放在字标旁，并用作 favicon。图形是黑底短行加一枚 `#2858e8` 句点，SVG 带 `<title>groks. 标记</title>`。纯黑背景上给标记加一圈中性描边，避免深色方块融进底色。不使用远程头像，不注入本站 analytics beacon，不新增第三方字体或统计。
- 构建 `tools/dots-build.mjs` 从同一已验证内容生成 `/editions/` 与 `/editions/<id>/`，并从 `tools/canvas-models.tsx` 生成完整档案页 `/model-info/`：完整正文、香港日期、来源链接和 CollectionPage 数据均来自正式期次，不发布 examples。`/model-info` 与 `/model-info/` 都回到这一页。档案页顶部导语只展示收录范围和最近一日摘要，并按句读拆成短段落；更早的 `此前 …` 摘要放进可折叠的「往日要点」，每条单独成段。正文 `<Text>` 与「数据截至」Callout 按空行或句读拆成多个 `<p>`，保留全部事实、数字、日期和链接。首页 HTML 含可抓取的三栏目录，JS 启动后换成互动版；页脚保留文章目录链接。静态期次提供返回互动版的入口，不加载反馈或分析脚本。Dots 独立生成 robots.txt 与 sitemap.xml；CDN 附加的 robots 规则仍需线上检查。
- 内容真源 `dots/content/index.json`，`dots.content/1`，香港日期。首页三栏为模型动态、CUHK info、算命大师，版式各自不同，不合成一条信息流。每日 HN 十篇与每周歌单保留在 `/editions/` 和归档，不删除。正文按行内 Markdown 渲染（粗体、斜体、代码、链接），并把裸 HTTPS 地址收成可读链接；模型动态另用字重、标记和可信度标签区分已核实条目与未证实传闻。公开字段白名单由 `tools/dots-validate.mjs` 校验。内容只能包含审校后的公开材料。
- 发布时间由调用方现有任务管理：每日香港 10:00、周日香港 19:00 左右。本仓库没有新增内容调度，也不能自行读取 ChatGPT 聊天。
- `node tools/dots-publish.mjs /path/to/edition.json` 导入已审校单期；修订保留期次和条目 ID。`node tools/dots-validate.mjs` 校验；仅提交 `dots/content/index.json`，推 `main` 即运行现有 CI。
- 反馈服务 `tools/dots-service/` 构建同一 GHCR package 的 `feedback-<sha>` 镜像。`platform` 新增 `svc-dots-feedback` 和 `dots-feedback` 持久卷；仅 `Host(dots.vincejiang.com) && PathPrefix(/api/)`，优先级 1100，无宿主机公开端口。不改 status/cus 等服务。
- CI 先通过原有 `deploy-pinned.sh` 发布静态站，再用 `./deploy-pinned.sh svc-dots-feedback feedback-<sha> dots.vincejiang.com` 发布反馈服务，服务各自可回滚。静态服务成功而反馈失败时 CI 失败，页面可读但需修复/回滚反馈服务后再验收。
- `POST /api/feedback` 只收 `{id,reaction:up|down|heart,value:boolean}`，同源 Origin 检查、有限 ID 白名单、1KiB 上限、短时 IP 限流（仅进程内哈希）与 Traefik 限流。SQLite 事务提交之后才确认成功；同匿名浏览器同条目 up/down 互斥、heart 独立。Cookie 仅用于去重，不能声称识别真实身份或完全防刷。
- `GET /api/feedback` 返回当前匿名浏览器选择和公共计数；`GET /api/feedback/summary` 仅返回匿名公共汇总，`dots.feedback/1`；均 no-store。前端约每 30 秒刷新公共计数，自己写入成功即时更新。
- Mac 执行 `python3 tools/dots-sync-feedback.py`：读取公开汇总，用 Mac 已有 gh 身份将白名单投影提交至同仓库 **dots-feedback 分支 / feedback/latest.json**。不向服务器复制私钥或 token。分支不匹配部署 workflow 的 main 触发条件。无变化不提交，普通 fast-forward push 防覆盖；竞态失败重跑即可。
- 快照 `dots.feedback.snapshot/1`：`window=lifetime-current-state`，是可撤回的累计当前状态，**不可把多份快照相加**；稳定 item_id 关联内容，version=内容 SHA256，exportedAt 表示抓取时刻，lastChangedAtUnix 表示条目最近变更。仅公开 up/down/heart 汇总，不公开 IP、Cookie 或原始逐访客记录；样例票不导出。
- 双向任务顺序：先 `dots-sync-feedback.py` → 读取远端 `dots-feedback:feedback/latest.json` → 生成新一期 → 人工/任务审校公开边界 → publish + validate + commit + push main → 等该 SHA 的 CI 成功。不存在任意网页点击唤醒助手的接口；反馈在下一期读取时影响选题，不等于实时通知，更不是用户本人的偏好。
- 单次读 GitHub：`gh api repos/VincentJiang06/vincejiang-demo/contents/feedback/latest.json?ref=dots-feedback --jq .content` 后 base64 解码（返回的是公开数据，不是凭证）。同步脚本只在调用时运行；未新建 cron/第三套定时任务。
- SQLite 数据持久卷不能删除。人工备份应使用 SQLite backup API 生成一致快照，而不是只复制 WAL 模式主文件。后台备份策略接入另行确认；当前容器重建可保留反馈，不能宣称已具备异地灾备。

### 14.1 精读与唱片架 UI 契约

- HN 期次在独立页保留全部正文；`preview` 若存在可作摘要。首次十篇各四节，保持原 ID 与排序。首页不再把精读当成主栏。
- 音乐 `artwork` 可选，只接受 `https://is1-ssl.mzstatic.com/image/thumb/.../320x320bb.jpg` 固定图片地址，无查询参数。需人工核验曲目/专辑匹配；字段白名单不等于内容真实性核验。图片失败显示艺人文字封套，链接和介绍仍可用。
- 唱片架使用 CSS 透视、封套侧边、唱片和层板阴影；原生 details/summary 支持触屏与键盘。减少动态效果设置关闭倾斜和动画。必要阅读局限留在期次正文/说明，重复功能介绍移到关于页。
- `dots/feedback.css` 为独立 SVG 反馈组件，`feedback-state.mjs` 管理乐观更新、同条目 pending、失败回滚、排除写入前已开始的旧读取；后台回执才提示保存完成。公开 API 契约不变。请求超时提示未确认，后续读服务器状态收敛。
- `node --test tools/dots-client.test.mjs` 测状态行为与封面边界，CI 与 SQLite 行为测试一起执行；nginx 明确为两个 `.mjs` 模块发送 JavaScript MIME。

- 构建在新拷贝的 Dots 产物中为 JS/CSS/SVG 及两个模块 import 加同一 SHA256 内容版本参数；资源内容变化即换 URL，不依赖访问者清理旧版缓存。源码不写死版本。HTML 和资源继续发送 no-cache 以复核；新页面引用版本 URL，避开此前已永久缓存的无版本资产。

### 14.2 三栏简报（2026-12-05）

首页同时展示三个独立栏目，而不是把全部期次混成一条信息流，也不是等宽看板。导航和归档筛选使用同一组 kind：

| kind | 公开名称 | 契约 |
| --- | --- | --- |
| `models` | 模型动态 | 每日约 21:00。首页主栏：导语、第一条作头条，其余条目保留完整简报正文。条目数量不固定，每条须有 HTTPS 来源。不要求 Hacker News 链接。完整按日档案在 `/model-info/`。 |
| `cuhk` | CUHK info | 港中大沙田本部工程学院与 CSE。通栏编号公报。期次日期是汇总日；条目原发布日期留在 `category` 或正文。每条须有 HTTPS 来源。 |
| `suanming` | 算命大师 | 与 CUHK info 相同的通栏编号横排，只用面向读者的文字。正式条目的 `sources` 必须为空。公开页不写幸运数字、分数或推导过程。 |
| `hn` | 每日精读 | 归档。正式期次仍须十篇，且每篇保留 `news.ycombinator.com` 讨论。 |
| `music` | 每周歌单 | 归档。正式曲目仍须 Apple Music 链接与核验封面规则。 |

公开 kind 只有上表五类。`node tools/dots-publish.mjs` 可导入这些 kind；此后修订已发布期次时不得改 kind、日期或条目 ID。主站目录按 kind 分到人工智能、校园或人文，不再把非歌单期次一律标成科技精读。

香港与北京同为 UTC+8。模型动态正文里的「北京时间」按简报自身的时间窗口书写，不另造时差。

版式用系统字体栈：界面是苹方 / 冬青黑 / Noto Sans CJK / 微软雅黑，正文是宋体 / Noto Serif CJK，不加载远程字体。亮色底 `#ffffff`、字色 `#111111`；暗色（`prefers-color-scheme: dark`）底 `#000000`、字色 `#f2f2f2`。句点蓝仍是 `#2858e8`。正文由本地 renderer 生成受限 HTML，链接仍只接受 HTTPS。

## 15. Study 课程笔记

[Study 首页](https://vincejiang.com/study/) 和 [2026T1 学期目录](https://vincejiang.com/study/2026T1/) 从四门 CSCI 全题精讲进入逐讲学习、总结、历年题、专项、限时卷与作答记录。每门课另有 `/study/2026T1/CSCI编号/` 目录，提供讲次和中英文检索。[期末复习](https://vincejiang.com/study/2026T1/final/) 汇总同一组读本与试卷。[期中复习](https://vincejiang.com/study/2026T1/midterm/) 链到 3130 的 L01–L06 和 3160 的预备课至 L09。GENA2122 与 ESTR1002 仍按独立文章阅读。

### 内容与来源

| 课程 | 正式读本 | 选材和范围 |
| --- | --- | --- |
| CSCI3130 计算理论 | `/study/2026T1/final/csci3130/` | 2026T1 本届期末重点为 L06–L10，首屏和两份模拟卷按此范围编排。全课基础、扩展与 2021–2025 T1 历年题独立可查。 |
| CSCI3150 操作系统 | `/study/2026T1/final/csci3150/` | L00–L15。按原年份、学期、题号保留 2021–2025 T1 与 T2，长题分组。2025T2 缺选择题，2024T2 只计 B 卷选题。后者 Q2 未收录，另设边界检查练习 Sp03 Q4。 |
| CSCI3160 算法设计与分析 | `/study/2026T1/CSCI3160/final/` | 两讲预备课和 L01–L20，L15 为选读，L16–L20 对应课程网站第 15–19 讲。2021–2025 T1 历年题和 15 份教师专项。2021 两部分各 18 分，按原分部题号阅读，题型分值分析只统计有单题分数的其他四年。2024 缺 Q1。 |
| CSCI3230 人工智能 | `/study/2026T1/final/csci3230/` | L01–L13。2025T1 为 CSCI3230 与 ESTR3108 联合卷节选，同一份内容只计一次。2024T1 是 ESTR3108 节选，2023T1 是 ESTR3108 全卷。另列三道学期未核的课程样题。 |

每道题分英文题面、中文题意、提示和中英解答四层。保留解题条件、试卷身份、原题号与可核分值，标清重述、重绘和解答中另设的小例子。遇到原题条件不全或来源批注有误时，在答案旁说明所用假设或反例。3130、3150、3230 的专项由 AI 自编，每门两份模拟各从本课专项取题，选题互不重复。自编分值和建议时间只用于练习。限时卷复用同一题库，合计时不再加一遍。专题、辅导和章内互动例题也不重复计入历年题。

章内要点要给出问题、推理和检验方法。公式旁说明求什么、符号含义、取值条件和结果，复杂计算保留简短代入或图例。推导、反例、算法和可试算的数据随讲次维护。测试中的枚举只验证有限输入。

### 维护位置

- `tools/study-guides.mjs` 组装读本，`tools/study-final/guides/` 维护正文、题目、图示和交互。3130、3150、3230 由 `theory.mjs`、`os.mjs`、`ai.mjs` 组织，`render.mjs` 使用 3160 的版式、字体和主题。`reader.js` 管理题面切换、收藏、作答、筛选、限时与书签。每次调整答案，都要同步看对应的图、英文作答、互动算例和关联题目。
- `tools/study-final/csci3160.html` 保留公开底稿。`guides/algorithms25.mjs` 合入 2021 和 2025 两份题，`algorithms-matrix.mjs` 校验题型、主题与分值。复杂度、方案恢复、伪代码与逐步演算沿用读本，`algorithms-labs.mjs` 补入二分、LCS 和最远点试算。更新底稿需保留旧题号和页面结构，先核对公开内容及来源。不要把本地含扫描图的 HTML 直接替入。
- 3150 的 `/csci3150/questions/` 与 Study 共用生成结果，两个网址各自声明 canonical。`/csci3150/` 的图解目录、时序图、文件系统、页表、同步与并发页面由 `writeOsWeb` 接入共享导航。3130 的手抄参考和 3230 的速览、网络图、搜索算法都在读本内。3130 可下载的手绘参考 SVG 保留原地址。
- `tools/study-index.mjs` 和 `tools/study-directory.mjs` 从成品提取讲次、要点、题名、题量和限时卷，不在目录另存正文和解答。`guides/terms.mjs` 维护英文同义词，沿用原辅导编号。深浅外观与跟随系统共用 `vince-study-theme`。收藏和作答保存在本机浏览器。
- 所有公开页保留标题、简介、canonical 和分享元数据。课程正文使用 LearningResource。文章更新日期取发布副本的 Git 日期。公式使用本地 KaTeX，字体不依赖外部服务。手机上长公式和表格局部滚动。

### 旧链接与公开边界

1. `tools/study-redirects.json` 把已合并的文章指向相应讲次、例题或专题。`tools/study-bookmarks.mjs`、`guides/sections.json`、`legacy-links.json` 和 `books/{3150,3160}/bookmarks.json` 处理旧分册、历史标题与编号。3160 线上与离线的同号书签按各自的原含义映射。
2. 有独立小节的旧文章使用 `legacy3130.json` 与 `legacy3230.json` 在浏览器按 fragment 映射。旧分册同样保留浏览器内映射。这些入口必须保留可读 fragment 的页面。其余原文入口由 `docker/site.conf` 精确 301 到新版，并附带查询参数。静态预览同时生成简短的 noindex 跳转页，排除在课程列表、检索和 sitemap 外。已撤下的两份旧复习 PDF 不再输出，服务器保留到课程读本的跳转。
3. `tools/study-content/manifest.json` 仅为文章和来源记录。构建时排除已迁移的 CSCI 正文，拒绝把未映射的旧课件讲解作为另一个入口重新上线。保留其他课程已审阅的文章。GENA2122 沿用 Issues in American Culture & History 的课程身份，保留不同日期安排与来源差异。
4. 课件原件、试卷扫描、个人作答、作业原题及解答、分级提示、提交包、教学联系资料、记忆库、核验文件和内部流程资料均保留本地。更新前比较本地资料和线上深化稿，避免用历史稿覆盖后续推导。公开资料不带私人路径或工作记录。此前的分册和导入过程可从 Git 历史 `67dffb9:SPEC.md` 第 15 节查阅。

### 验证与发布

从最新 `main` 创建独立分支。依赖使用 `tools/` 和 `tools/sound-dashboard/` 各自的锁文件。生成最新站点清单后执行以下检查。

```bash
node tools/gen-manifest.mjs
node tools/build-sound-dashboard.mjs
node tools/study-build.mjs /tmp/vince-study-preview
python3 tools/study-verify.py /tmp/vince-study-preview
(cd tools && npm run check && npm test)
node tools/build-site.mjs --out /tmp/vince-study-release
python3 tools/study-verify.py /tmp/vince-study-release
```

`tools/study.test.mjs` 检查各卷题数和可用分值、每题四层、要点回链、旧地址及 Nginx 规则。`tools/study-verify.py` 检查实际输出的资产、链接、锚点与重复 ID。其他文章需要单独刷新时可使用 `tools/study-import.mjs` 的 `--course` 选项，核对导入的来源和哈希。更新四册直接修改以上公开源文件。重跑导入不能自动生成或更新读本。

用桌面与手机浏览器核对目录搜索、亮暗色、公式、图示放大、计时与切卷、收藏、答题记录、深链接重载和旧链接落点。正常合入 `main` 后跟进 GitHub Actions，核对 `/release-version.json` 与发布提交的一致性，再运行 `node tools/verify-public-release.mjs --origin https://vincejiang.com --sha "$(git rev-parse HEAD)"` 并抽查正式页。

## 16. Netstall 支持路径（2026-10-03）

正式支持地址为 `https://vincejiang.com/netstall`（无尾斜杠），隐私政策为 `https://vincejiang.com/netstall#privacy`。静态源码从 `cellprobe/` 移到 `netstall/`；Nginx 精确路由直接提供 index.html，旧 `/cellprobe`、`/cellprobe/`、`/cellprobe/index.html` 及新路径尾斜杠/index.html 变体 301 到正式地址，保留查询参数，浏览器保留隐私 fragment。不使用 netstall 子域。复用现有 Tunnel / Traefik / svc-vincejiang 与标准 CI/CD，回滚沿用镜像 SHA 回滚。

`tools/seo.mjs` 的 `publicPagePath` 将 `/netstall/index.html` 映射为 `/netstall`，构建 sitemap、静态元数据和审计共享映射；其余目录继续保留原有尾斜杠。SEO 集成测试验证新地址被收录且旧地址未残留。

GENA2122 的正式目录为 `/gena2122-presentation/`，两个作品分别使用其下的 `presentation/` 和 `final-project/`。主站 sitemap 收录这三个地址；已迁移的旧入口由 `docker/site.conf` 重定向。
