# 雨夜车窗（rain）

资产驱动的雨夜情绪模板。三张同机位车窗底图（plate，指承载镜头裁切的画面底图）交叉淡化，运行时叠加固定种子的雨痕、雾气和手写显字。品牌文字、声明与预览标记每帧保留。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 夜色 | 0–4 秒 | 雨痕中出现第一句雾玻璃手写文字。 |
| 将明 | 4–8 秒 | 对齐底图淡化，示例人物改写句子。 |
| 清晨 | 8–12 秒 | 光线转亮，示例独白收束。 |

示例文案均为虚构配置，不是获批视频稿。

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `night` | `assets/night-window.jpg` | 雨夜车窗；三张图须同窗框、同地平线、同机位。 |
| `dusk` | `assets/dusk-window.jpg` | 将明车窗，与夜景逐像素对齐。 |
| `dawn` | `assets/dawn-window.jpg` | 清晨车窗，与前两张逐像素对齐。 |

路径从 `index.html` 出发。绝对路径、file/data/blob URL、网络 URL 都会被拒绝；素材没有内置在公共模板里。

## 配置字段

- `preview`：示例默认 `true`。缺必需图时生成程序底图，并在避开场景文案的预览条显示 `EXAMPLE ASSETS / NOT FOR PRODUCTION`。
- `requiredAssets`：`key/path/description` 元数据；场景用 `asset` 引用 key。
- `scenes[].start/end/transition`：绝对场景时间和与前一底图的淡化秒数。
- `crop`、`focal`、`camera`：归一化裁切、原图焦点和本地时间镜头关键帧。关键帧支持 `at` 或 `p`，以及 `zoom/scale`、`panX/x`、`panY/y`。
- `fogText`、`fogFrom`、`fogSize`、`anchors.fog`：雾面手写字、起点、字号和归一化文字锚点。
- `title/subtitle/caption/texts`：通用完整句文字；`texts` 支持 `anchor/at/from/to/reveal`，reveal 可为 `fade/typewriter/wipe/brush/develop`。
- `brand.logo`：可选本地相对 logo；生产管线应提供官方文件。品牌文字固定为 `AuraMate 灵伴`，`disclaimer` 必须替换为真实声明。

## 预览、审批与生产

直接打开 `index.html`，等待 `await window.STYLE.ready` 后调用 `await window.STYLE.render(t)`；所有图像和 logo 都经 `STYLE.ready` 加载。缺图占位只证明配置和绘制路径可运行，不证明真实素材存在、三张图已对齐、人物未被裁掉、雨雾下文字可读、素材有权使用或最终画面通过验收。

真实制作前必须完成适用导演流程的完整稿、`clips.json` 与审批，再替换真实素材和文案，由生产构建设置 `preview=false` 并配置官方 logo 与实际声明。`preview=false` 时任何必需素材缺失、logo 加载失败或占位残留都会使 `STYLE.ready` 拒绝；占位预览绝不能直接作为生产成片或生产证明。
