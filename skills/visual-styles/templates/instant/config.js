window.STYLE_CONFIG = {
  style: "instant",
  preview: true,
  seed: 2401,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构照片示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#d9d1c4", text: "#3e3934", muted: "#6c645c" },
  requiredAssets: [
    { key: "window", path: "assets/photo-window.jpg", description: "拍立得照片一，主体清晰并预留旋转后的裁切余量。" },
    { key: "street", path: "assets/photo-street.jpg", description: "拍立得照片二，与整组示例保持统一色温。" },
    { key: "table", path: "assets/photo-table.jpg", description: "拍立得照片三，静物主体位于焦点附近。" }
  ],
  scenes: [
    {
      asset: "window", start: 0, end: 4, defaults: false, focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.06 }, { at: 4, zoom: 1.13, panY: -0.05 }],
      rotation: { from: -6, to: -2 },
      title: "示例人物把第一张相片放进故事。",
      handwritten: "示例人物在窗边等到光线变得柔和。",
      caption: "示例人物在窗边等到光线变得柔和。"
    },
    {
      asset: "street", start: 4, end: 8, defaults: false, focal: [0.52, 0.46],
      camera: [{ at: 0, zoom: 1.04, panX: -0.08 }, { at: 4, zoom: 1.12, panX: 0.08 }],
      rotation: { from: 5, to: 1 },
      title: "示例人物用第二张相片推进故事。",
      handwritten: "示例人物沿着街道找到刚才问题的线索。",
      caption: "示例人物沿着街道找到刚才问题的线索。"
    },
    {
      asset: "table", start: 8, end: 12, defaults: false, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.05 }, { at: 4, zoom: 1.1, panY: 0.05 }],
      rotation: { from: -3, to: 3 },
      title: "示例人物用第三张相片收束故事。",
      handwritten: "示例人物把新的答案留在日常桌面上。",
      caption: "示例人物把新的答案留在日常桌面上。"
    }
  ]
};
