window.STYLE_CONFIG = {
  style: "iso",
  preview: true,
  seed: 101,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构等距示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#c3d4cf", text: "#29453f", muted: "#4f6d65" },
  requiredAssets: [
    { key: "room", path: "assets/iso-room.png", description: "等距微缩房间，透明或纯色背景，透视为统一轴测角度。" },
    { key: "street", path: "assets/iso-street.png", description: "等距微缩街景，标注目标位置清楚。" },
    { key: "station", path: "assets/iso-station.png", description: "等距微缩车站，主体避开顶部和底部模糊带。" }
  ],
  scenes: [
    {
      asset: "room", start: 0, end: 4, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.09, panX: 0.04 }],
      title: "示例讲解从微缩房间开始。",
      subtitle: "中央清晰带保留模型细节，上下两端产生 tilt-shift 模糊。",
      titleColor: "#29453f", subtitleColor: "#4f6d65", captionColor: "#29453f", captionBox: "rgba(239,239,218,.92)",
      labels: [
        { at: [0.36, 0.43], anchor: [0.2, 0.28], text: "角色甲提出示例问题", from: 0.5 },
        { at: [0.68, 0.61], anchor: [0.77, 0.43], text: "桌面保留示例线索", from: 1.4 }
      ],
      caption: "labels.at 相对图像区域定位，anchor 决定标签和引线终点。"
    },
    {
      asset: "street", start: 4, end: 8, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.04, panX: -0.04 }, { at: 4, zoom: 1.1, panX: 0.05 }],
      title: "示例讲解沿着微缩街道推进。",
      subtitle: "标注逐个出现，不用现代仪表盘覆盖模型。",
      titleColor: "#29453f", subtitleColor: "#4f6d65", captionColor: "#29453f", captionBox: "rgba(239,239,218,.92)",
      labels: [
        { at: [0.3, 0.58], anchor: [0.2, 0.35], text: "角色甲经过示例街角", from: 0.4 },
        { at: [0.7, 0.45], anchor: [0.77, 0.27], text: "角色乙提供示例方向", from: 1.3 }
      ],
      caption: "真实标注应指出素材中实际存在的物体，不能凭空编造位置。"
    },
    {
      asset: "station", start: 8, end: 12, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.08, panY: -0.04 }],
      title: "示例讲解在微缩车站完成收束。",
      subtitle: "最后一个标注停留到幕尾，方便独立读清。",
      titleColor: "#29453f", subtitleColor: "#4f6d65", captionColor: "#29453f", captionBox: "rgba(239,239,218,.92)",
      labels: [
        { at: [0.52, 0.52], anchor: [0.5, 0.3], text: "角色甲选择示例下一步", from: 0.6 },
        { at: [0.72, 0.66], anchor: [0.78, 0.5], text: "车站承接示例结尾", from: 1.6 }
      ],
      caption: "三幕模型均为待替换的虚构资产，不代表真实地点。"
    }
  ]
};
