# 行书语录（calligraphy）

暗色山水、透明旅人剪影和固定种子星空组成三幕，完整语录通过笔迹式横向遮罩逐步显现。旅人是独立资产，可与不同山水底图组合。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 山谷 | 0–4 秒 | 示例旅人提出问题，第一句语录 reveal。 |
| 水岸 | 4–8 秒 | 镜头横移，旅人重新理解问题。 |
| 星空 | 8–12 秒 | 最后一句语录完整停留并收束。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `mountain` | `assets/ink-mountain.jpg` | 暗色山景，保留星空和人物负空间。 |
| `river` | `assets/ink-river.jpg` | 暗色水岸，透视统一。 |
| `valley` | `assets/ink-valley.jpg` | 暗色山谷，中央下方可容纳旅人。 |
| `traveller` | `assets/ink-traveller.png` | 透明背景原创旅人剪影，不含文字。 |

路径只接受本地相对路径；网络 URL、绝对路径和 data/blob 地址均拒绝。

## 配置字段

- `asset` 选择山水，`overlayAsset` 选择透明旅人；两者都必须在 `requiredAssets` 登记。
- `crop/focal/camera` 控制山水，`fit=contain` 由运行时用于旅人完整显示。
- `quote/quoteSize/anchors.quote` 控制语录内容、字号和锚点；`title/subtitle/caption/texts` 为通用文字。
- `seed` 固定星点和闪烁；示例 `preview=true`，`brand.logo` 可设本地官方文件，品牌文字固定 `AuraMate 灵伴`。

## 生产审批与占位边界

`STYLE.ready` 等待山水、旅人、可选 logo 和字体。共享预览条会明确显示 `EXAMPLE ASSETS / NOT FOR PRODUCTION`，但占位无法证明旅人透明边缘、暗部语录对比、山水与人物比例、素材使用权或真实语录审批状态，不能当作生产验收。

真实制作必须先获批完整文章或连续稿与 `clips.json`，再填写真实语录并替换素材。生产构建设置 `preview=false`、配置官方 logo 和实际声明；必需图片缺失会拒绝 `STYLE.ready`，生产模式不会接受任何占位资产。
