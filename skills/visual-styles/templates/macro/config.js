window.STYLE_CONFIG = {
  style: "macro",
  preview: true,
  seed: 3101,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构微距示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#07100d", text: "#eef4e9", muted: "#b9c8b7" },
  requiredAssets: [
    { key: "leaf", path: "assets/macro-leaf.jpg", description: "高分辨率叶片微距，至少有两个可供 rack focus 的清晰细节区。" },
    { key: "fabric", path: "assets/macro-fabric.jpg", description: "高分辨率纤维微距，前后景纹理位置明确。" },
    { key: "mineral", path: "assets/macro-mineral.jpg", description: "高分辨率矿物微距，焦点区域避开文字安全区。" }
  ],
  scenes: [
    {
      asset: "leaf", start: 0, end: 4, transition: 0.7, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.05 }, { at: 4, zoom: 1.1 }],
      title: "示例镜头把焦点从叶脉移到水珠。",
      subtitle: "focusRegions 同时描述位置、清晰区域和背景模糊量。",
      focusRegions: [
        { at: 0, x: 0.35, y: 0.42, radiusX: 0.28, radiusY: 0.2, blur: 14 },
        { at: 3.6, x: 0.65, y: 0.54, radiusX: 0.22, radiusY: 0.18, blur: 18 }
      ],
      caption: "rack focus 在连续关键帧之间插值，而不是突然切换清晰区域。"
    },
    {
      asset: "fabric", start: 4, end: 8, transition: 0.7, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.04, panX: -0.04 }, { at: 4, zoom: 1.1, panX: 0.04 }],
      title: "示例镜头沿着纤维改变清晰区域。",
      subtitle: "清晰层使用柔和椭圆遮罩，背景层保持真实底图内容。",
      focusRegions: [
        { at: 0, x: 0.28, y: 0.58, radiusX: 0.25, radiusY: 0.17, blur: 16 },
        { at: 2.0, x: 0.52, y: 0.4, radiusX: 0.3, radiusY: 0.2, blur: 12 },
        { at: 3.7, x: 0.72, y: 0.55, radiusX: 0.22, radiusY: 0.18, blur: 18 }
      ],
      caption: "三个焦点关键帧展示连续 rack focus，不添加虚拟景深事实。"
    },
    {
      asset: "mineral", start: 8, end: 12, transition: 0.7, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.05 }, { at: 4, zoom: 1.09, panY: -0.03 }],
      title: "示例镜头让矿物细节成为结尾。",
      subtitle: "末个焦点停留足够时间，让说明文字完整可读。",
      focusRegions: [
        { at: 0, x: 0.62, y: 0.38, radiusX: 0.25, radiusY: 0.18, blur: 15 },
        { at: 3.4, x: 0.42, y: 0.56, radiusX: 0.32, radiusY: 0.22, blur: 10 }
      ],
      caption: "真实素材必须提供足够分辨率，否则占位预览不能证明最终质感。"
    }
  ]
};
