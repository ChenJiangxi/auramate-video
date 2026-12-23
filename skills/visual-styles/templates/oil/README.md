# 古典油画（oil）

暗墙上的深框油画缓慢推近，斜向反光以 screen 混合响应画面明暗，象牙白展签独立在画框外。本模板与 `museum` 共享 `drawGallery`、装框、展签和反光函数。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 虚构肖像 | 0–4 秒 | 从暗墙观看一幅虚构肖像。 |
| 虚构风景 | 4–8 秒 | 镜头横移进入画内，展签保持独立。 |
| 虚构静物 | 8–12 秒 | 静物高光与反光收束，不再增加装饰。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `portrait` | `assets/painting-portrait.jpg` | 原创虚构肖像油画。 |
| `landscape` | `assets/painting-landscape.jpg` | 原创虚构风景油画。 |
| `still-life` | `assets/painting-still-life.jpg` | 原创虚构静物油画。 |

图片路径相对于 `index.html`，拒绝绝对路径、网络 URL 和 data/blob 地址。

## 配置字段

- `asset/start/end`、`crop/focal/camera` 控制作品和缓慢镜头。
- `artLabel/artMeta` 是展签内容；`title/subtitle/caption/texts` 是画面叙述文字。
- `seed` 固定暗墙颗粒；示例 `preview=true`，`requiredAssets` 登记所有作品。
- `brand.logo` 为可选本地相对路径，运行时始终绘制精确 `AuraMate 灵伴` 和 `disclaimer`。

## 生产审批与占位边界

图片和 logo 在 `STYLE.ready` 中加载，装框与反光由 `render(t)` 确定性绘制。占位油画不能证明画框内构图完整、真实画布的明暗反光自然、展签名称与作者资料准确、作品使用权清楚或完整稿已经审批，不能作为生产验收。

真实制作须先获批完整稿与 `clips.json`，再替换原创或获授权的作品、真实展签和文案。生产构建设置 `preview=false`，配置官方 logo 与实际声明；缺必需作品会拒绝 `STYLE.ready`，生产模式不会接受任何占位图。
