window.STYLE_CONFIG = {
  style: "oriental-cuts",
  preview: true,
  seed: 4501,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构意象示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#171310", text: "#efe2c4", muted: "#c8b99c" },
  requiredAssets: [
    { key: "moon", path: "assets/cut-moon.jpg", description: "东方意象快剪图一，主体明确且构图简洁。" },
    { key: "bridge", path: "assets/cut-bridge.jpg", description: "东方意象快剪图二，与图一切换时有形状对比。" },
    { key: "lantern", path: "assets/cut-lantern.jpg", description: "东方意象快剪图三，保留暗部承托文字。" },
    { key: "boat", path: "assets/cut-boat.jpg", description: "东方意象快剪图四，横向主体预留裁切余量。" },
    { key: "bamboo", path: "assets/cut-bamboo.jpg", description: "东方意象快剪图五，竖向线条适合竖屏。" },
    { key: "dawn", path: "assets/cut-dawn.jpg", description: "东方意象快剪图六，作为收束镜头。" }
  ],
  scenes: [
    {
      asset: "moon", start: 0, end: 4, focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.08 }, { at: 2, zoom: 1.14, panX: 0.08 }],
      beatMap: [0, 2], sequence: ["moon", "bridge"],
      title: "示例旁白用两个节拍建立意象。",
      subtitle: "beatMap 使用场景内秒数，sequence 按顺序提供资产 key。",
      caption: "每个切点重新计算镜头进度，切镜闪光只持续很短时间。"
    },
    {
      asset: "lantern", start: 4, end: 8, focal: [0.5, 0.44],
      camera: [{ at: 0, zoom: 1.06, panX: -0.05 }, { at: 2, zoom: 1.12, panX: 0.06 }],
      beatMap: [0, 1.5, 2.8], sequence: [{ at: 0, asset: "lantern" }, { at: 1.5, asset: "boat" }, { at: 2.8, asset: "lantern" }],
      title: "示例旁白用三个节拍推进意象。",
      subtitle: "对象形式的 sequence 可直接写 at，并覆盖单镜头焦点。",
      caption: "真实节拍应服从获批配音，而不是让旁白追赶固定切点。"
    },
    {
      asset: "bamboo", start: 8, end: 12, focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.07 }, { at: 2, zoom: 1.13, panY: -0.06 }],
      beatMap: [0, 2], sequence: ["bamboo", "dawn"],
      title: "示例旁白用最后两个节拍完成收束。",
      subtitle: "末图停留两秒，片尾品牌与声明始终存在。",
      caption: "六张示例图均为待替换资产，不包含任何旧片媒体。"
    }
  ]
};
