---
name: visual-styles
description: AuraMate 画面风格模板与素材接口。13套纯代码模板、18套素材驱动模板、9种真实 footage 待补；配置驱动、确定性 Canvas 帧、统一审批、静帧与无声母版渲染。触发词：画面模板、视频风格、木版年画、极简黑白、赛事转播、像素风、visual style、render(t)。
---

# visual-styles — 可执行画面模板

这里放**实际可运行的模板与资源接口**，不是风格愿望清单。当前分为：

| 状态 | 数量 | 含义 |
|---|---:|---|
| `executable` | 13 | 纯代码即可渲染：原有4套 + diary、answer-doodle、paper、metro、dossier、ink-grid、tang-silhouette、ink-chibi、torn-comic |
| `asset-required` | 18 | 模板与素材接口完成；生产必须提供用户插图／照片／视频，预览占位不能替代 |
| `reference` | 9 | 需要真实产品或第三方 footage；没有真实素材、权利与来源记录时不能标为完成 |

原有4套是木版年画、极简黑白、赛事转播、像素对战。具体模板路径、资源要求和每种风格的状态见本目录 `catalog.json`。
**素材接口完成不等于素材已获授权，真实 footage 待补不等于可以用通用动画冒充。**
原有标题／数据卡在 `skills/html-motion-cards/`。

## 一、审批仍然先于真实制作

- 原创视频先执行 `skills/lingban-video-director/`：完整 `script.md`、`clips.json` 和用户审批完成后，
  再把获批内容填入模板配置、规划分镜和渲染。
- 模板自带的虚构示例只用于预览风格，类似合成 fixture，不需要内容审批，也不能作为真实事实或成片交付。
- 已有素材只剪原声且无新增 TTS 时可走 director 的 `edit` 例外；新增旁白仍须审批。
- 测评数字和比分必须来自已锁定数据。示例 Team A / Team B 只是占位，不得替换成未核实的结果。

## 二、预览模板

从仓库根目录运行：

```bash
# 一张静帧，不生成视频
node skills/visual-styles/lib/render-style.js \
  --template skills/visual-styles/templates/nianhua \
  --png work/nianhua-preview.png --time 2

# 渲染模板自带的 12 秒虚构示例
node skills/visual-styles/lib/render-style.js \
  --template skills/visual-styles/templates/pixel \
  --out work/pixel-preview.mp4
```

需要 `node + playwright + chromium + ffmpeg`。渲染器只关闭自己启动的浏览器，不清理其他 Chrome 进程；
不生成逐帧缓存，不调用图像、视频或音乐生成模型。为读取工程相对 logo，渲染器允许本地文件访问，
因此只运行本仓库或自己工程里的可信模板，不打开下载来的 HTML。

`build-style-config.js --fixture` 只用于没有用户审批的合成预览：它跳过审批，但在 `style-build.json`
写入 `fixture: true`，任何真实 `--project` 渲染都会拒绝它。不得把 fixture 当作生产凭证。

## 三、真实工程：配置构建 → 无声母版 → 主管线合成

真实工程不手工改一份配置就直接出片，按下面顺序：

```bash
# 1) 读取获批 clips + 真实音频，生成 config.js 与 style-build.json
#    broadcast / pixel 另需真实三轮 --data；其他含结构化字段的场景也须按 references/production-payload.md 提供实际 payload
node skills/visual-styles/lib/build-style-config.js \
  --template skills/visual-styles/templates/nianhua \
  --project . --out html/styles/nianhua

# 2) 渲染无声视觉母版，并生成 shots.tsv；已有 shots 时用 --force 明确重建
node skills/visual-styles/lib/render-style.js \
  --template html/styles/nianhua --project . \
  --out work/nianhua-visual.mp4 --force

# 3) 主管线仍负责唯一真实音频合成
lib/build-vertical.sh --project . --out <slug>-nosub.mp4

# 4) 字幕基线使用 style-build.json 的 caption_y，再烧录并生成交付指纹
/usr/bin/python3 lib/gen-subs.py --project . --y <caption_y>
lib/burn-subs.sh <slug>-nosub.mp4 <slug>-v1.mp4

# 5) 交付前检查审批、音频、字幕、视觉母版和最终 MP4
lib/audit-video.sh --project . --video <slug>-v1.mp4 --target 40-60
```

`build-style-config.js` 会强制 production gate 和逐文件音频指纹检查，使用 `lib/timeline.py` 的绝对帧边界，
写入 clips、配置、模板、音频和场景指纹。素材型模板同时把 `preview` 强制设为 `false`，缺真实素材就失败。
结构化内容的实际 payload 格式见 `references/production-payload.md`。
`broadcast` 与 `pixel` 当前只接受恰好 3 段 clips 和 3 轮数据，长片不会静默归并成错误轮次。

`render-style.js` 只输出**无声视觉母版**，不再接受 `--audio`。它复核 style-build、官方 logo 文件哈希和
精确的 `AuraMate 灵伴` 文字，输出 `shots.tsv` 并回写母版指纹。`build-vertical.sh` 使用这份 shots 与真实音频合成。
`burn-subs.sh` 额外写出 `<成片>.delivery.json`，把最终 MP4 与实际字幕清单、clips、音频和样式构建绑定。

## 四、模板接口

每个目录包含：

```text
index.html   # 全部样式与绘制代码，canvas#stage
config.js    # window.STYLE_CONFIG：可编辑示例与主题参数
README.md    # 该模板的配置说明
```

`index.html` 在 `config.js` 之后执行，并暴露：

```js
window.STYLE = {
  width: 1080, height: 1920,             // 逻辑场景尺寸；pixel 为 270×480，Canvas 可预先放大合成
  outputWidth: 1080, outputHeight: 1920, // 最终输出；可与逻辑场景尺寸不同
  duration: 12,                          // 示例时长，渲染器可覆盖
  pixelated: false,                      // pixel 模板为 true，使用最近邻
  ready: Promise,                        // 字体、logo 与其他资源就绪
  render: async (t) => { /* 画 t 秒这一帧 */ }
}
```

- 每一帧只由 `t` 和配置决定；使用固定种子的 `rng/hash`，禁止 `Math.random`、`requestAnimationFrame`
  和依赖墙上时间的 CSS 动画。
- 每帧重设 transform、alpha、composite、filter、对齐、基线、line dash 和 `letterSpacing`。
- 静态纹理、点阵、遮罩与像素字尽量预计算；字体用实际字形和字重加载，并等待 `document.fonts.ready`。
- `captionY` 是该模板为完整字幕预留的基线。模板先避开这一带，不能用场景短标题代替完整 `text`，
  也不能仅因自带大字就跳过字幕；只有完整文字全程可见时才走 `--visible-text` 人工复核路线。
- 不引用本机绝对路径、在线图片、旧片台词、真实个人数据、生成帧或旧交付文件。

## 五、渲染器参数

```text
--template <目录或 index.html>  必填
--out <mp4>                    输出无声视觉母版
--project <工程目录>            真实工程必填；复核审批、音频与 style-build
--png <png>                    只输出一张预览，替代 --out
--time <秒>                    静帧时间，默认 0
--duration <秒>                仅预览截短或冻结末尾；真实工程禁止覆盖音频时间轴
--fps <帧率>                   预览默认 30；真实工程必须等于 style-build 的 FPS
--gap <秒>                     默认 0.25，必须与 style-build 一致
--shots <路径>                 默认 <project>/shots.tsv；已存在时需 --force 才重建
--force                       明确重建已有 shots/config
--chrome <Chromium 可执行文件>  可选；也可用 CHROME_PATH
--data <已锁定数据.json>        build-style-config 专用：broadcast / pixel 的真实三轮数据
```

模板的 `render(t)` 是异步函数，渲染器逐帧等待并通过管道写给 ffmpeg，保留背压，避免一次性占用全部帧内存。
渲染后还会用 ffprobe 核对画幅、帧数和实际时长；提交前 ffmpeg 提前退出会直接失败。
