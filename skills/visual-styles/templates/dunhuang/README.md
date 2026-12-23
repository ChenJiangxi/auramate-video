# 石窟壁画（dunhuang）

原创虚构壁画置于漆黑洞窟与拱形边界中，暖光束、固定种子浮尘和逐渐出现的颜料碎屑建立材质。文字使用高对比框，剥落效果不盖住信息。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 纹样 | 0–4 秒 | 示例叙述从装饰纹样开始。 |
| 人物壁画 | 4–8 秒 | 镜头横移，原创人物壁画推进叙述。 |
| 拱顶 | 8–12 秒 | 拱形构图收束，不再增加装饰信息。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `pattern` | `assets/mural-pattern.jpg` | 原创虚构装饰纹样壁画。 |
| `procession` | `assets/mural-procession.jpg` | 原创虚构人物壁画。 |
| `ceiling` | `assets/mural-ceiling.jpg` | 原创虚构拱顶壁画，主体适合拱形裁切。 |

路径相对于 `index.html`，绝对路径和网络地址均拒绝。

## 配置字段

- `requiredAssets` 和 `asset` 管理壁画；`crop/focal/camera` 控制拱形内的构图和推近。
- `transition` 控制相邻壁画淡化；`seed` 固定光束中的浮尘与剥落碎片。
- `title/subtitle/caption/texts` 为通用锚点文字，场景可设置深色 `titleBox/captionBox`。
- 示例 `preview=true`；`brand.logo` 可设本地官方文件，品牌文字固定 `AuraMate 灵伴`，`disclaimer` 每帧显示。

## 生产审批与占位边界

图片经 `STYLE.ready` 加载，`render(t)` 以固定种子绘制浮尘与碎屑。占位图不证明壁画主体在拱形内完整、浮尘不过量、文字与墙面有足够对比、素材不属于受限复制、历史说明准确或内容已经审批，不能作为生产验收。

真实制作须先获批完整稿与 `clips.json`，核对素材使用权和题材，再替换虚构壁画与文案。生产构建设置 `preview=false` 并配置官方 logo 和真实声明；缺必需壁画会拒绝 `STYLE.ready`，占位预览不可交付。
