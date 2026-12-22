# 模板目录

当前可执行模板：`nianhua`、`mono`、`broadcast`、`pixel`。

每套都是独立目录，不依赖其他项目文件。复制目录后只改 `config.js` 和必要的绘制参数；
不要把真实项目内容直接提交回公共模板。

新增模板必须满足：

1. `index.html` + `config.js` + `README.md` 齐全，含 `canvas#stage`。
2. 实现 `window.STYLE` 的 `width/height/outputWidth/outputHeight/duration/ready/render`。
3. `render(t)` 确定性、可重入，不依赖墙上时间；静态资源在 `ready` 前完成。
4. 示例内容虚构且不暗示真实结果，不含本机路径、旧片媒体或外部网络依赖。
5. 支持 `STYLE_CONFIG.brand.logo` 工程相对路径；默认图标只能标记为预览。
6. 真实制作前须完整稿获批，不能借模板预览绕过导演工作流。

统一渲染：`skills/visual-styles/lib/render-style.js`。
