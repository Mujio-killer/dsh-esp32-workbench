# ESP32 工作台（dsh-esp32-workbench）

DeepSeek Harness 左侧栏里的 ESP32 硬件画廊：把有趣的产品与项目做成可筛选的卡片，点开可以看简介、关键截图或动图、成本估算、复刻难点和演示视频。

![ESP32 工作台图标](icon.svg)

## 功能

- 左侧栏芯片图标入口，主区打开完整工作台；卡片网格与详情两级视图。
- 卡片展示缩略图、一句话简介、成本估算、难点评分（1–5）和中文标签，支持标签筛选。
- 详情页展示 2–4 句介绍、成本口径、难点说明、来源、加入日期，以及产品页和视频外链。
- 发布快照内置 **19 个**已核对的 ESP32 硬件项目，覆盖开发板、掌机、电子纸、桌面机器人、AI 硬件与艺术装置。
- Host 半通过同源只读接口 `/esp32-workbench/data.json` 提供数据；文件暂时读不到或损坏时回退到最近一次有效内容，页面不会整页崩溃。
- 纯界面与本地数据，不请求模型、不访问第三方 API、不需要密钥；只有你打开的外链图片/视频由浏览器访问第三方站点。

## 安装

发布到官方目录后，可在 DSH 的插件市场搜索 `dsh-esp32-workbench`。也可以直接从公开 GitHub 仓库安装：

```sh
dsh plugin --profile <profile> add github:Mujio-killer/dsh-esp32-workbench
```

然后刷新 DSH 页面：左侧栏面板图标区会出现绿色芯片图标（`order: 40`），点击即可打开。

## 兼容性与依赖

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| DeepSeek Harness | `^0.3.0-rc.4`（`engines.dsh`） | 在 0.3.0-rc.4 上运行验证；使用 `webServer.register`、`ctx.slots` 与 package 的 `dsh.bundle` / `dsh.client` 声明。 |
| Node.js | `>=18` | Host 半只使用 Node 内置模块与 Web `Response`。 |
| npm 依赖 | 无 | 没有安装脚本或原生构建，也不 import `@deepseek-ai/*`；React 与 Slots 由 DSH 浏览器运行时提供。 |

## 更新数据

插件自带的是发布时快照，**不会自行联网或定时改写**。`data.json` 与 `index.js` 位于同一插件目录，数据结构详见 [docs/DETAIL.md](docs/DETAIL.md)。修改后可点页面上的「刷新」。

如需每周自动整理，可在你的 DSH 里配置一个定时任务，让 agent 检索新项目、核对公开直链并写回运行环境中该插件的 `data.json`。仓库内的数据不是自动服务，升级到新版本时会替换为那一版内置的快照。

## 数据与边界

- `data.json` 中整理的标题、简介、成本口径和难点评分是编辑性摘要；价格与难度为发布时资料或估算，以原项目页为准。
- `media` 只收录核对时可公开访问的图片/动图直链；`video` 只收录官方或作者演示链接，没有时留空。
- 外部媒体受第三方站点可用性影响，链接失效不会影响列表其他条目。
- 本项目与 Espressif、Arduino、LILYGO、M5Stack、Petoi 等被收录品牌无隶属关系；商标归各自权利人。

## 开发与校验

```sh
node --check index.js
node --check client.js
node -e 'JSON.parse(require("fs").readFileSync("data.json","utf8")); console.log("ok")'
npm pack --dry-run
```

## 许可

[MIT](LICENSE) © 2026 Mujio-killer
