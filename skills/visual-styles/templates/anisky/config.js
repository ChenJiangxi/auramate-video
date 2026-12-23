window.STYLE_CONFIG = {
  style: "anisky",
  preview: true,
  seed: 2601,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构天空示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#698cc2", text: "#fffdf1", muted: "#e5edff" },
  requiredAssets: [
    { key: "morning", path: "assets/sky-morning.jpg", description: "连续动画天空底图一，保留宽阔云层和地平线。" },
    { key: "golden", path: "assets/sky-golden.jpg", description: "连续动画天空底图二，与相邻底图保持相近透视。" },
    { key: "night", path: "assets/sky-night.jpg", description: "连续动画天空底图三，为流星保留上半部暗部。" }
  ],
  scenes: [
    {
      asset: "morning", start: 0, end: 4, transition: 1.4, focal: [0.48, 0.44],
      camera: [{ at: 0, zoom: 1.08, panX: -0.3 }, { at: 4, zoom: 1.13, panX: 0.25 }],
      title: "示例人物沿着晨光整理问题。",
      subtitle: "宽天空底图缓慢横移，光束按照固定种子改变强弱。",
      meteors: [{ at: 2.5, x: 0.18, y: 0.19 }],
      caption: "这一幕展示连续天空镜头，而不是一张静止背景图。"
    },
    {
      asset: "golden", start: 4, end: 8, transition: 1.4, focal: [0.52, 0.45],
      camera: [{ at: 0, zoom: 1.1, panX: -0.18 }, { at: 4, zoom: 1.16, panX: 0.32 }],
      title: "示例人物在云层之间找到转折。",
      subtitle: "第二张底图接上前一个镜头的运动方向。",
      meteors: [{ at: 1.1, x: 0.1, y: 0.23 }, { at: 3.1, x: 0.48, y: 0.17 }],
      caption: "meteors 使用场景内秒数控制流星出现的位置和时机。"
    },
    {
      asset: "night", start: 8, end: 12, transition: 1.4, focal: [0.5, 0.4],
      camera: [{ at: 0, zoom: 1.06, panX: -0.2 }, { at: 4, zoom: 1.12, panX: 0.18 }],
      title: "示例人物把最后的愿望交给夜空。",
      subtitle: "末幕延长流星间隔，让完整句子保持可读。",
      meteors: [{ at: 0.8, x: 0.12, y: 0.2 }, { at: 2.4, x: 0.42, y: 0.16 }],
      caption: "示例中的旁白只用于预览，真实制作仍须先获批完整稿。"
    }
  ]
};
