---
name: visual-styles
description: AuraMate 近期已验证画面风格的可执行模板。当前含木版年画、极简黑白、赛事转播、像素对战；配置驱动、确定性 Canvas 帧、统一静帧与 MP4 渲染。触发词：画面模板、视频风格、木版年画、极简黑白、赛事转播、像素风、visual style、render(t)。
---

# visual-styles — 可执行画面模板

这里放**实际可运行的模板**，不是风格愿望清单。当前只有四套已做成过整片的模板：

| 模板 | 适用内容 | 主要视觉 |
|---|---|---|
| `nianhua` | 历史、文化、概念演变 | 宣纸、木版年画框、题签、卷轴展开、插图窗口 |
| `mono` | 哲学、观点、抽象关系 | 黑底米白细线、显影、点群、流线、衬线文字 |
| `broadcast` | 数据测评、真实比赛与对比 | LIVE 计分板、玻璃面板、金属字、滚动快讯、数据回放 |
| `pixel` | 轻松科普、入门、游戏化对比 | 270×480 硬像素画布、条形面板、扫描线、最近邻放大 |

其余风格的选题路由与制作规则见 `docs/visual-style-playbook.md` 和本目录 `catalog.json`。
`catalog.json` 明确区分 `executable` 与 `reference`；**手册条目不等于已有可执行模板**。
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

## 三、真实工程怎么用

1. 把需要的模板目录复制到工程，例如 `html/styles/nianhua/`。
2. 修改复制后的 `config.js`：场景、文字、真实数据、时长、颜色、品牌和声明。
3. 用真实配音时长安排场景起止；不要让画面时长反过来逼文稿凑拍。
4. `STYLE_CONFIG.brand.logo` 填官方 logo 的**工程相对路径**。默认字母图标和文字角标只用于预览；
   正式成片必须显示官方 logo + `AuraMate 灵伴`，并避开平台 UI，保留到最后一帧。
5. 先出一张代表静帧检查，再渲染视频。后续字幕、合规、音频与交付审计仍走主管线。

```bash
node <仓库>/skills/visual-styles/lib/render-style.js \
  --template html/styles/nianhua --out work/nianhua.mp4 --audio audio/mix.wav
```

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
- 不引用本机绝对路径、在线图片、旧片台词、真实个人数据、生成帧或旧交付文件。

## 五、渲染器参数

```text
--template <目录或 index.html>  必填
--out <mp4>                    输出视频
--png <png>                    只输出一张预览，替代 --out
--time <秒>                    静帧时间，默认 0
--duration <秒>                覆盖配置的视频时长；按 FPS 向上取到完整帧，日志输出实际时长
--fps <帧率>                   默认 30
--audio <音轨>                 可选，合成音轨；不自动决定文稿或场景
--chrome <浏览器路径>          可选；也可用 CHROME_PATH。未装 bundled Chromium 时使用已有浏览器
```

模板的 `render(t)` 是异步函数，渲染器逐帧等待并通过管道写给 ffmpeg，保留背压，避免一次性占用全部帧内存。
