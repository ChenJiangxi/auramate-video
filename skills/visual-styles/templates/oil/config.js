window.STYLE_CONFIG = {
  style: "oil",
  preview: true,
  seed: 1301,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构油画示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#11100f", text: "#e8dfca", muted: "#b8aa91", titleFamily: "Georgia, Songti SC, STSong, serif" },
  requiredAssets: [
    { key: "portrait", path: "assets/painting-portrait.jpg", description: "原创虚构油画一，主体和画内光线清晰。" },
    { key: "landscape", path: "assets/painting-landscape.jpg", description: "原创虚构油画二，保留画框内完整构图。" },
    { key: "still-life", path: "assets/painting-still-life.jpg", description: "原创虚构油画三，静物高光适合反光演示。" }
  ],
  scenes: [
    {
      asset: "portrait", start: 0, end: 4, focal: [0.5, 0.42],
      camera: [{ at: 0, zoom: 1.01 }, { at: 4, zoom: 1.08, panY: -0.04 }],
      title: "示例导览从一幅虚构肖像开始。",
      subtitle: "暗墙、深画框和象牙白展签建立观看距离。",
      artLabel: "虚构肖像甲", artMeta: "原创示例画作 · 待替换资产",
      caption: "斜向反光通过 screen 混合扫过画面，亮部响应原有明暗。"
    },
    {
      asset: "landscape", start: 4, end: 8, focal: [0.48, 0.47],
      camera: [{ at: 0, zoom: 1.02, panX: -0.06 }, { at: 4, zoom: 1.09, panX: 0.06 }],
      title: "示例导览用一幅虚构风景推进叙述。",
      subtitle: "镜头缓缓进入画内，展签保持在画框之外。",
      artLabel: "虚构风景乙", artMeta: "原创示例画作 · 待替换资产",
      caption: "oil 与 museum 共用 framedPlate 和 galleryLabel，不维护重复实现。"
    },
    {
      asset: "still-life", start: 8, end: 12, focal: [0.52, 0.5],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.08 }],
      title: "示例导览在一幅虚构静物前结束。",
      subtitle: "末幕保留完整展签，反光结束后不再添加装饰。",
      artLabel: "虚构静物丙", artMeta: "原创示例画作 · 待替换资产",
      caption: "示例不包含真实馆藏名称、作者信息或旧片图像。"
    }
  ]
};
