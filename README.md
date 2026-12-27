# 长工学子网站 · 我的校园

> 长沙工业学院校园宣传站点：校园风光、学院与实验室、竞赛资讯、招生与合作、留言板与匿名访问统计。

![首屏](screenshots/01-hero.jpg)

## 项目简介

这是一个面向长沙工业学院的校园宣传网站，用原生 HTML / CSS / JavaScript 构建，不依赖前端框架，改起来直观、打开也快。页面内容包含学校概况、各专业学院、实训实验室、校园生活图集、招生信息、校企合作、竞赛资讯与报名入口，并配有 3D 校园地图、宣传片播放、留言板和访问量统计。

站点同时适配手机与桌面：窄屏下自动切换为移动端布局，导航、轮播、图集与表单都做了触屏优化。

## 功能特点

- **校园风光轮播首屏**：多张实景大图自动轮播，支持左右切换与圆点导航
- **学校概况 / 专业学院**：学院介绍与图集分区展示，滚动渐入
- **实训实验室与校园生活**：多组图集，点击可放大浏览
- **宣传片在线播放**：内置视频播放器，附封面与倍速、全屏控制
- **竞赛资讯**：常见学科竞赛一览，直接跳转官方报名/官网
- **招生与合作**：招生信息、校企合作图文展示
- **3D 校园地图**：独立页面（three.js）查看校园三维模型
- **留言板**：校园评语提交与展示，服务端存于 Netlify Blobs
- **访问统计**：累计访问量与访问用户量，匿名 Cookie 去重
- **响应式设计**：桌面 / 平板 / 手机三档布局，深色玻璃拟态 UI

## 界面预览

| 校园风光首屏 | 校园图集 |
| :---: | :---: |
| ![首屏](screenshots/01-hero.jpg) | ![校园图集](screenshots/02-campus.jpg) |

| 宣传片播放 | 留言板与访问统计 |
| :---: | :---: |
| ![宣传片](screenshots/03-video.jpg) | ![留言板与访问统计](screenshots/04-footer.jpg) |

## 技术栈

| 层 | 说明 |
| --- | --- |
| 前端 | 原生 HTML5 + CSS3 + JavaScript（无构建、无框架） |
| 3D | three.js（`assets/map/3d-campus.html`） |
| 服务端 | Netlify Functions v2（`/api/visit`、`/api/comments`） |
| 存储 | Netlify Blobs（访问统计与留言数据） |
| 部署 | Netlify（静态发布 + 函数） |

## 目录结构

```text
.
├── index.html                  # 站点首页（所有板块）
├── css/
│   └── style.css               # 全站样式与动效
├── js/
│   └── main.js                 # 轮播、图集、留言、统计等交互
├── assets/
│   ├── images/                 # 校园风光、学院、实验室、生活等图集
│   ├── video/                  # 宣传片与封面
│   ├── audio/                  # 背景音乐
│   └── map/3d-campus.html      # three.js 3D 校园地图
├── netlify/
│   └── functions/
│       ├── visit.mjs           # 访问统计（累计访问量 / 访问用户量）
│       └── comments.mjs        # 校园留言板
├── netlify.toml                # 发布目录、函数目录与安全响应头
└── package.json                # 仅含 @netlify/blobs 依赖
```

## 本地运行

静态部分可以直接起一个本地服务器查看（不要直接双击 `index.html`，部分资源需要 HTTP 环境）：

```bash
# 任选一种
npx serve .
# 或
python -m http.server 8080
```

打开 `http://localhost:8080` 即可。注意：留言板与访问统计依赖 Netlify Functions，本地静态服务器下会显示“统计服务未连接”“留言需部署后使用”，这属于正常现象。

若要在本地完整调试接口，可安装 Netlify CLI：

```bash
npm install
npx netlify dev
```

## 部署到 Netlify

1. 在 Netlify 新建站点，连接本仓库（或使用 CLI）
2. 构建命令留空，发布目录填 `.`（`netlify.toml` 已配置 `publish = "."`、`functions = "netlify/functions"`）
3. Netlify 会自动安装 `@netlify/blobs`，并把两个函数部署为 `/api/visit` 与 `/api/comments`
4. 可选环境变量 `VISIT_COOKIE_SECRET`：访客标识签名密钥，建议在站点设置里配置一个随机长字符串

部署后自检：

- 打开 `https://<你的站点>/api/visit`，应返回 `{"ok":true,"totalVisits":0,"uniqueUsers":0,...}`
- 打开 `https://<你的站点>/api/comments`，应返回 `{"ok":true,"items":[],"total":0}`

## 说明

- 访问统计为匿名计数：首次访问写入随机的访客标识 Cookie，同一浏览器后续访问不再重复计入“访问用户量”；清除 Cookie 或换设备会被视为新访客。
- 页面图文素材来源于长沙工业学院官网及公开渠道，仅用于校园宣传展示，版权归原作者所有。
