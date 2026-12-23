window.STYLE_CONFIG = {
  style: "clay",
  preview: true,
  seed: 1001,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构黏土示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#b7a995", text: "#392d25", muted: "#655447" },
  requiredAssets: [
    { key: "workshop", path: "assets/clay-workshop.jpg", description: "原创黏土布景一，含深边、高光边和统一角色。" },
    { key: "path", path: "assets/clay-path.jpg", description: "原创黏土布景二，为十二帧抖动预留裁切余量。" },
    { key: "home", path: "assets/clay-home.jpg", description: "原创黏土布景三，角色材质与前两幕一致。" }
  ],
  scenes: [
    {
      asset: "workshop", start: 0, end: 4, zoom: 1.04, focal: [0.5, 0.47],
      title: "示例黏土角色在工作台提出问题。",
      subtitle: "画面按十二帧每秒产生轻微 boil，字幕保持高分辨率。",
      titleColor: "#392d25", subtitleColor: "#655447", captionColor: "#392d25", captionBox: "rgba(232,219,198,.92)",
      caption: "指纹弧线以 soft-light 混合到布景表面，不覆盖品牌声明。"
    },
    {
      asset: "path", start: 4, end: 8, zoom: 1.05, focal: [0.48, 0.48],
      title: "示例黏土角色沿着小路寻找答案。",
      subtitle: "镜头位置由整数帧号决定，不读取墙上时间。",
      titleColor: "#392d25", subtitleColor: "#655447", captionColor: "#392d25", captionBox: "rgba(232,219,198,.92)",
      caption: "每套真实布景都要预留轻微抖动空间，避免边缘露出空白。"
    },
    {
      asset: "home", start: 8, end: 12, zoom: 1.04, focal: [0.52, 0.46],
      title: "示例黏土角色把答案带回家。",
      subtitle: "末幕只保留轻微材质变化，让结尾句子稳定阅读。",
      titleColor: "#392d25", subtitleColor: "#655447", captionColor: "#392d25", captionBox: "rgba(232,219,198,.92)",
      caption: "三幕均为虚构布景，不使用旧项目角色、媒体或台词。"
    }
  ]
};
