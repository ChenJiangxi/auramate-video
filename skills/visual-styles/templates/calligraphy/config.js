window.STYLE_CONFIG = {
  style: "calligraphy",
  preview: true,
  seed: 3601,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构语录示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#111821", text: "#eee4cd", muted: "#b9b09d" },
  anchors: { quote: [0.5, 0.61] },
  requiredAssets: [
    { key: "mountain", path: "assets/ink-mountain.jpg", description: "暗色山水底图，为星空和旅人留出负空间。" },
    { key: "river", path: "assets/ink-river.jpg", description: "暗色水岸底图，保持统一地平线。" },
    { key: "valley", path: "assets/ink-valley.jpg", description: "暗色山谷底图，中央下方可容纳旅人。" },
    { key: "traveller", path: "assets/ink-traveller.png", description: "透明背景的旅人剪影，三幕共用，不含文字。" }
  ],
  scenes: [
    {
      asset: "mountain", overlayAsset: "traveller", start: 0, end: 4, transition: 1.1, focal: [0.5, 0.4],
      camera: [{ at: 0, zoom: 1.06 }, { at: 4, zoom: 1.12, panX: 0.08 }],
      title: "示例旅人把第一个问题带进山谷。",
      subtitle: "星空按固定种子闪烁，透明旅人剪影从暗处显现。",
      quote: "示例旅人先看清要去哪里，再决定怎样出发。",
      caption: "quote 用横向笔迹遮罩 reveal=brush 逐段揭示。"
    },
    {
      asset: "river", overlayAsset: "traveller", start: 4, end: 8, transition: 1.1, focal: [0.48, 0.42],
      camera: [{ at: 0, zoom: 1.04, panX: -0.08 }, { at: 4, zoom: 1.11, panX: 0.1 }],
      title: "示例旅人在水岸重新理解问题。",
      subtitle: "底图缓慢移动，语录区域保持稳定以便阅读。",
      quote: "示例旅人允许路途改变计划，却不丢掉最初的问题。",
      caption: "真实语录必须来自获批文章，不能把示例句当成制作稿。"
    },
    {
      asset: "valley", overlayAsset: "traveller", start: 8, end: 12, transition: 1.1, focal: [0.52, 0.43],
      camera: [{ at: 0, zoom: 1.05 }, { at: 4, zoom: 1.1, panY: -0.06 }],
      title: "示例旅人把自己的答案留在星空下。",
      subtitle: "最后一幕停止添加新元素，让完整语录停留。",
      quote: "示例旅人带着能够验证的下一步继续前行。",
      caption: "三幕人物、语录和风景均为虚构配置示例。"
    }
  ]
};
