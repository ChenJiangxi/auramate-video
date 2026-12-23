# 动画天空（anisky）

连续动画天空底图配合慢速横移、交叉淡化、固定种子光束与定时流星。三幕共用 `PlateRuntime`，无需外部网络、字体或动画循环。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 晨光 | 0–4 秒 | 示例人物沿晨光整理问题，第一次流星出现。 |
| 金色云层 | 4–8 秒 | 镜头延续横移，两次流星推动转折。 |
| 夜空 | 8–12 秒 | 流星间隔拉长，完整句子停留。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `morning` | `assets/sky-morning.jpg` | 晨空底图，云层与地平线清楚。 |
| `golden` | `assets/sky-golden.jpg` | 金色天空，与相邻底图透视相近。 |
| `night` | `assets/sky-night.jpg` | 夜空，上半部为流星留暗部。 |

路径相对于 `index.html`；绝对路径和网络地址一律拒绝。

## 配置字段

- `preview=true` 是示例默认值；`requiredAssets` 登记真实资产，缺失时只生成明确标记的示例占位。
- `scenes[].asset/start/end/transition` 控制底图、时间和连续淡化。
- `crop/focal/camera` 控制裁切、焦点与推近横移；`meteors` 是 `{at,x,y}` 数组，`at` 为场景内秒数，`x/y` 为屏幕归一化起点。
- 通用 `title/subtitle/caption/texts` 使用文字锚点；`texts[].from/to` 为场景内时间。
- `seed` 固定光束和装饰；`brand.logo` 只接受本地相对路径。运行时始终绘制精确品牌文字 `AuraMate 灵伴` 与 `disclaimer`。

## 生产审批与占位边界

`STYLE.ready` 等待全部底图、可选 logo 和系统字体；随后以确定性 `render(t)` 逐帧绘制。预览占位只用于检查模板结构，不证明天空连续性、流星暗部对比、人物或标题裁切、真实素材版权和最终视觉质量，不能用于生产交付。

真实制作须先获批完整稿和 `clips.json`，再替换素材与虚构文字，使用实际配音调整场景和流星时间。生产构建设置 `preview=false`，提供官方 logo 与真实声明；缺任何必需资产都会让 `STYLE.ready` 拒绝，占位图永远不会被生产模式接受。
