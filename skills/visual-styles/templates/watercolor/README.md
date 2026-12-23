# 水彩绘本（watercolor）

真实水彩底图在不规则湿边遮罩中显影，配合纸纹、半透明颜料边、斑点和缓慢镜头。显影同时改变颜色、模糊和边缘范围，而非普通全屏淡入。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 花园 | 0–4 秒 | 示例人物在展开的湿色块里发现花园。 |
| 河流 | 4–8 秒 | 新颜料种子形成另一组边缘，镜头沿河移动。 |
| 归处 | 8–12 秒 | 水彩归处收束，完整句子保持可读。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `garden` | `assets/watercolor-garden.jpg` | 水彩花园，主体在中央安全区。 |
| `river` | `assets/watercolor-river.jpg` | 水彩河流，保留纸白与透明色块。 |
| `home` | `assets/watercolor-home.jpg` | 水彩归处，适合缓慢推近。 |

仅接受相对 `index.html` 的本地路径，不接受绝对路径或任何 URL。

## 配置字段

- `requiredAssets` 与 `scenes[].asset` 定义并引用图像；示例 `preview=true`。
- `theme.pigment` 控制颜料边和斑点；`theme.text/muted` 控制纸面文字。
- `crop/focal/camera` 支持归一化裁切、焦点与关键帧推近。
- `title/subtitle/caption/texts` 是通用锚点文字；各场景可覆盖颜色与文字框。
- `seed` 固定湿边、纸纤维和斑点；`brand.logo`、`brand.text` 与 `disclaimer` 每帧绘制，品牌文字固定为 `AuraMate 灵伴`。

## 生产审批与占位边界

图片和可选 logo 在 `STYLE.ready` 中加载；`render(t)` 只由配置、固定种子和 `t` 决定。缺图时的水彩占位明显标注示例，但它不证明湿边与真实颜色相容、主体没有被不规则遮罩切掉、纸面文字对比足够、真实素材获授权或最终镜头获批。

真实制作必须先完成完整稿和分镜配置审批，再替换所有资产与虚构文字。生产构建设置 `preview=false`、配置官方 logo 和真实声明；必需素材缺失或占位残留会拒绝 `STYLE.ready`，因此示例预览不能作为生产验收或交付依据。
