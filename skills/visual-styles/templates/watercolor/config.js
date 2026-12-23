window.STYLE_CONFIG = {
  style: "watercolor",
  preview: true,
  seed: 2501,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构水彩示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#f3eee2", text: "#3e4650", muted: "#66717b", pigment: "#738faa" },
  requiredAssets: [
    { key: "garden", path: "assets/watercolor-garden.jpg", description: "透明感水彩花园，主体位于中央安全区。" },
    { key: "river", path: "assets/watercolor-river.jpg", description: "水彩河流，保留湿润色块与纸白。" },
    { key: "home", path: "assets/watercolor-home.jpg", description: "水彩归处，主体位置适合慢推近。" }
  ],
  scenes: [
    {
      asset: "garden", start: 0, end: 4, focal: [0.5, 0.48],
      camera: [{ at: 0, zoom: 1.02 }, { at: 4, zoom: 1.09, panY: -0.08 }],
      title: "示例人物在湿色块里发现花园。",
      subtitle: "纸白先出现，图像随后沿不规则边缘显影。",
      titleColor: "#3e4650", subtitleColor: "#66717b", captionColor: "#3e4650", captionBox: "rgba(250,246,237,.9)",
      caption: "bloom 不是普通淡入，而是颜色、清晰度和颜料边缘一起展开。"
    },
    {
      asset: "river", start: 4, end: 8, focal: [0.48, 0.5],
      camera: [{ at: 0, zoom: 1.04, panX: -0.08 }, { at: 4, zoom: 1.11, panX: 0.1 }],
      title: "示例人物顺着河流改变叙述方向。",
      subtitle: "每一幕使用相同纸纹和独立的颜料种子。",
      titleColor: "#3e4650", subtitleColor: "#66717b", captionColor: "#3e4650", captionBox: "rgba(250,246,237,.9)",
      caption: "更换底图时，应让主体留在中央，不要依赖裁切救回构图。"
    },
    {
      asset: "home", start: 8, end: 12, focal: [0.52, 0.48],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.08, panY: 0.06 }],
      title: "示例人物在水彩归处结束这段旅程。",
      subtitle: "边缘颜料保持半透明，不遮挡下方完整句子。",
      titleColor: "#3e4650", subtitleColor: "#66717b", captionColor: "#3e4650", captionBox: "rgba(250,246,237,.9)",
      caption: "三幕示例均为虚构画面，不能当作真实素材已经齐备的证明。"
    }
  ]
};
