window.STYLE_CONFIG = {
  style: "chibi-pencil",
  preview: true,
  seed: 3701,
  duration: 12,
  captionY: 1400,
  mode: "lyrics",
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构彩铅示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#e9e2d4", text: "#4e4941", muted: "#746c61" },
  requiredAssets: [
    { key: "question", path: "assets/pencil-question.png", description: "Q版彩铅角色场景一，透明或浅色背景。" },
    { key: "diagram", path: "assets/pencil-diagram.png", description: "Q版彩铅角色场景二，为下方关系图留空间。" },
    { key: "answer", path: "assets/pencil-answer.png", description: "Q版彩铅角色场景三，角色造型与前两幕一致。" }
  ],
  scenes: [
    {
      asset: "question", start: 0, end: 4, mode: "lyrics", focal: [0.5, 0.43],
      camera: [{ at: 0, zoom: 1.02 }, { at: 4, zoom: 1.07 }],
      title: "示例角色用两句歌词提出问题。",
      subtitle: "彩铅底图保留纸张颗粒，歌词逐字出现。",
      titleColor: "#4e4941", subtitleColor: "#746c61", captionColor: "#4e4941", captionBox: "rgba(246,239,224,.92)",
      lyrics: [
        { from: 0.35, to: 2.05, text: "示例角色把心里的疑问画成一盏灯。" },
        { from: 2.05, to: 3.9, text: "示例角色沿着灯光寻找可以行动的线索。" }
      ],
      caption: "scene.mode=lyrics 时，lyrics 的 from/to 使用场景内秒数。"
    },
    {
      asset: "diagram", start: 4, end: 8, mode: "diagram", focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.03, panX: -0.04 }, { at: 4, zoom: 1.08, panX: 0.04 }],
      title: "示例角色用一张图解回答问题。",
      subtitle: "同一绘制模式切换为节点和连线，不复制另一套运行时。",
      titleColor: "#4e4941", subtitleColor: "#746c61", captionColor: "#4e4941", captionBox: "rgba(246,239,224,.92)",
      diagram: {
        nodes: [
          { at: [0.18, 0.5], text: "角色甲提出示例问题" },
          { at: [0.5, 0.22], text: "图解整理示例线索" },
          { at: [0.82, 0.5], text: "角色乙选择示例行动" }
        ],
        links: [{ from: 0, to: 1, label: "整理" }, { from: 1, to: 2, label: "行动" }]
      },
      caption: "scene.mode=diagram 时，节点位置相对下方图解区域归一化。"
    },
    {
      asset: "answer", start: 8, end: 12, mode: "lyrics", focal: [0.5, 0.44],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.07, panY: -0.04 }],
      title: "示例角色用两句歌词收束回答。",
      subtitle: "最后一句完整停留，不被新增装饰打断。",
      titleColor: "#4e4941", subtitleColor: "#746c61", captionColor: "#4e4941", captionBox: "rgba(246,239,224,.92)",
      lyrics: [
        { from: 0.35, to: 2.0, text: "示例角色把复杂的线索变成简单的下一步。" },
        { from: 2.0, to: 3.9, text: "示例角色带着自己的节奏完成这段故事。" }
      ],
      caption: "示例歌词不是真实歌曲，也不包含旧片台词。"
    }
  ]
};
