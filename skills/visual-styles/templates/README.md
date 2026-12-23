# 模板目录

当前有 13 套纯代码模板、18 套素材驱动模板；另 9 种需要真实 footage 的风格在 `catalog.json` 标为 `reference`。
以 `catalog.json` 为唯一状态清单，不把本页简表当成完成数量。

纯代码：`nianhua`、`mono`、`broadcast`、`pixel`、`diary`、`answer-doodle`、`paper`、`metro`、`dossier`、`ink-grid`、`tang-silhouette`、`ink-chibi`、`torn-comic`。
素材模板与 `asset-required` 状态见 `catalog.json`。

每套都是独立目录，不依赖其他项目文件。复制目录后只改 `config.js` 和必要的绘制参数；
不要把真实项目内容直接提交回公共模板。

新增模板必须满足：

1. `index.html` + `config.js` + `README.md` 齐全，含 `canvas#stage`。
2. 实现 `window.STYLE` 的 `width/height/outputWidth/outputHeight/duration/ready/render`。
3. `render(t)` 确定性、可重入，不依赖墙上时间；静态资源在 `ready` 前完成。
4. 示例内容虚构且不暗示真实结果，不含本机路径、旧片媒体或外部网络依赖。
5. 支持 `STYLE_CONFIG.brand.logo` 相对当前 `index.html` 的路径；默认图标只能标记为预览。
6. 真实制作前须完整稿获批，不能借模板预览绕过导演工作流。

统一渲染：`skills/visual-styles/lib/render-style.js`。
