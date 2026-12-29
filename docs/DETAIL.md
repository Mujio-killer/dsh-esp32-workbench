# ESP32 工作台

左侧栏（面板图标区）有一个芯片图标入口，点开后在主区域打开工作台页面：卡片列表 → 点卡片进入详情。

## 页面

- **列表**：缩略图、标题、一句话简介、成本、难点、标签；顶部可刷新、按标签筛选。
- **详情**：关键截图或动图、完整简介、成本估算、难点评分（1–5 分）、来源、加入时间，以及「打开产品页面」「看视频」两个外链。
- 图片来自公开页面；外链失效时该卡片显示占位图标，不影响其他内容。

## 数据

页面读取同插件目录下的 `data.json`：

```json
{
  "updatedAt": "2026-12-29T03:27:44Z",
  "items": [
    {
      "id": "unique-id",
      "title": "产品名",
      "blurb": "一句话简介",
      "intro": "两到四句较完整的介绍",
      "url": "https://example.com/product",
      "source": "来源站点",
      "price": "$35",
      "cost": "≈ $50 起（约 ¥360）",
      "costNote": "成本构成说明，标注估算口径",
      "difficulty": 3,
      "difficultyNote": "难点在哪",
      "media": [
        { "src": "https://example.com/shot.jpg", "caption": "截图说明" }
      ],
      "video": "https://www.youtube.com/watch?v=...",
      "tags": ["开发板", "掌机"],
      "addedAt": "2026-12-29"
    }
  ]
}
```

- `media` 可以是字符串数组或 `{src, caption}` 数组；`.gif` 会直接播放动画。
- `cost` / `costNote` / `difficulty` / `difficultyNote` / `video` / `intro` 均可省略；`difficulty` 为 1–5，表示复刻或上手难度。
- 面板按 `addedAt` 倒序、按 `url` 去重展示。

发布包内置 19 个条目的快照，插件自身不联网抓取，也不会在后台修改数据。要更新内容，可编辑 `data.json` 后在页面点「刷新」，或让你的 DSH agent 按上面的结构维护该文件，并在整理后执行一次 JSON 校验。需要定期更新时，可使用 DSH 的定时任务在运行环境里调用 agent 完成。

## 限制

- 面板只读取同源的数据文件，图片/视频是第三方外链，可能因防盗链或删除而失效。
- `cost` 与 `difficulty` 是估算值，口径写在 `costNote` / `difficultyNote` 里，不保证精确。
- 市场收录通过后，升级插件版本会更新内置快照；你对本地 `data.json` 的手动修改只属于当前安装副本，不会自动回推到仓库。
