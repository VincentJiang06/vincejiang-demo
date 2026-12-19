# vincejiang-demo

[vincejiang.com](https://vincejiang.com) 的源码 —— 一个放各种产品 demo 的纯静态站。

## 更新网站

把改动推送到 `main` 后，GitHub Actions 会检查完整站点、发布镜像、部署并从公网核对版本。在 [发布记录](https://github.com/VincentJiang06/vincejiang-demo/actions/workflows/deploy.yml) 查看本次提交的结果。线上版本可从 [release-version.json](https://vincejiang.com/release-version.json) 读取。

## 内容入口

[全站目录](https://vincejiang.com/explore/) 按七个内容主题组织作品、随笔、研究、课程与公开专题。首页搜索使用 `/explore/?q=关键词`，主题锚点可以分享。作品在 `site.config.json` 的 `gallery[].topic` 选择主题，目录会在构建时收集已发布的文章与课程。

主域也提供 [REACTOR 中英课程正文](https://vincejiang.com/reading/reactor/) 和 [groks. 各期简报](https://vincejiang.com/reading/dots/)。实验、图谱和反馈使用各自的互动原站。

## 加一个 demo

1. 仓库根目录建文件夹 `my-demo/`,放 `index.html`(及其静态资源)。
2. 在 `site.config.json` 的 `gallery` 中登记正式入口。首页、作品目录和 `llms.txt` 会随构建更新。
3. `git push`。

> 完整部署/架构/排障说明见 **[SPEC.md](SPEC.md)**。改部署逻辑请同步更新它。

## groks.

`https://dots.vincejiang.com`：模型动态、港中大资讯、算命大师，以及往期 HN 精读、每周歌单、归档与匿名反馈。公开内容在 `dots/content/index.json`；反馈汇总在同仓库 `dots-feedback` 分支的 `feedback/latest.json`。沿用本仓库 CI/CD，无新凭证。内容发布、Mac 同步和接口约定见 [SPEC §14](SPEC.md#14-groks)。

## Study 课程笔记

[Study](https://vincejiang.com/study/) 以四册全题精讲串起 CSCI3130、CSCI3150、CSCI3160 和 CSCI3230。每讲都有概念推导、图解和关联练习。按讲次复习，也可以从[期末复习](https://vincejiang.com/study/2026T1/final/) 选卷计时，或在[期中复习](https://vincejiang.com/study/2026T1/midterm/) 查找 3130 和 3160 的范围与例题。

历年题、课程样题、教师专项与 AI 自编题分别标明来源。英文题面、中文题意、提示和中英解答分步展开。原课件、试卷扫描及个人作业保留在本地。GENA2122 与 ESTR1002 仍按文章阅读。维护和验证见 [SPEC §15](SPEC.md#15-study-课程笔记)。

## 声音仪表盘

原公开地址 `/sound_dashboard/` 已返回 HTTP 410。源码位于 `tools/sound-dashboard/`，可在本地使用。首次 `cd tools/sound-dashboard && npm ci`，然后在仓库根运行 `node tools/build-sound-dashboard.mjs`，再运行站点生成器。CI 和 Docker 已包含此步骤，生成的 `/sound_dashboard/` 不入 Git。

命令行直接生成图片：进入 `tools/sound-dashboard`，`npm run build && npm link`，首次运行 `sound-dashboard --install-browser`，然后 `sound-dashboard --input examples/dashboard.json --jpeg card.jpg`。
