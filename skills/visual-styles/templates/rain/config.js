window.STYLE_CONFIG = {
  style: "rain",
  preview: true,
  seed: 2301,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#101923", text: "#edf4f5", muted: "#b9cbd2" },
  anchors: { fog: [0.5, 0.61] },
  requiredAssets: [
    { key: "night", path: "assets/night-window.jpg", description: "雨夜车窗底图；三张图必须同机位、同窗框、同地平线。" },
    { key: "dusk", path: "assets/dusk-window.jpg", description: "与 night 对齐的将明车窗底图。" },
    { key: "dawn", path: "assets/dawn-window.jpg", description: "与 night 对齐的清晨车窗底图。" }
  ],
  scenes: [
    {
      asset: "night", start: 0, end: 4, transition: 1.1,
      crop: [0, 0, 1, 1], focal: [0.5, 0.46],
      camera: [{ at: 0, zoom: 1.04, panX: 0, panY: 0 }, { at: 4, zoom: 1.1, panX: 0.08, panY: -0.04 }],
      title: "雨声让这段示例独白慢下来。",
      subtitle: "第一张车窗底图保持夜色，雨痕只改变玻璃表层。",
      fogText: "示例人物把没说出口的话写在雾玻璃上。",
      caption: "这一幕用同机位夜景展示雨痕、雾气与逐渐显出的手写字。"
    },
    {
      asset: "dusk", start: 4, end: 8, transition: 1.25,
      crop: [0, 0, 1, 1], focal: [0.5, 0.46],
      camera: [{ at: 0, zoom: 1.04, panX: 0, panY: 0 }, { at: 4, zoom: 1.1, panX: 0.08, panY: -0.04 }],
      title: "天色变化让示例人物看见新的答案。",
      subtitle: "第二张底图与夜景对齐，交叉淡化不会改变窗框位置。",
      fogText: "示例人物擦掉旧句子，又写下新的句子。",
      caption: "制作时让真实配音决定这句手写文字的出现时间。"
    },
    {
      asset: "dawn", start: 8, end: 12, transition: 1.25,
      crop: [0, 0, 1, 1], focal: [0.5, 0.46],
      camera: [{ at: 0, zoom: 1.04, panX: 0, panY: 0 }, { at: 4, zoom: 1.1, panX: 0.08, panY: -0.04 }],
      title: "清晨光线让这段示例独白落地。",
      subtitle: "第三张底图延续相同焦点，雨势配置保持克制。",
      fogText: "示例人物带着清楚的问题继续前行。",
      caption: "三幕只演示视觉结构，不构成已经获批的视频文稿。"
    }
  ]
};
