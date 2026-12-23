window.STYLE_CONFIG = {
  style: "museum",
  preview: true,
  seed: 4001,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构展品示例 · EXAMPLE LABELS · NOT FOR PRODUCTION",
  theme: { background: "#34312d", text: "#f0e8d8", muted: "#c8bdab" },
  requiredAssets: [
    { key: "vessel", path: "assets/exhibit-vessel.jpg", description: "虚构器物展品图，背景干净，适合装框。" },
    { key: "textile", path: "assets/exhibit-textile.jpg", description: "虚构织物展品图，主体位于中央。" },
    { key: "tool", path: "assets/exhibit-tool.jpg", description: "虚构工具展品图，细节清晰。" },
    { key: "figure", path: "assets/exhibit-figure.jpg", description: "虚构人物造型展品图，不含真实个人信息。" },
    { key: "pattern", path: "assets/exhibit-pattern.jpg", description: "虚构纹样展品图，保留边缘完整性。" },
    { key: "landscape", path: "assets/exhibit-landscape.jpg", description: "虚构风景展品图，适合慢速推近。" }
  ],
  scenes: [
    {
      asset: "vessel", start: 0, end: 4, focal: [0.5, 0.48],
      camera: [{ at: 0, zoom: 1.02 }, { at: 4, zoom: 1.06 }],
      title: "示例策展人用三件展品提出问题。",
      subtitle: "展墙上的三件作品同时存在，定时 slide 改变当前讲解对象。",
      exhibits: [
        { asset: "vessel", label: "示例器物甲", meta: "虚构展签 · 01" },
        { asset: "textile", label: "示例织物乙", meta: "虚构展签 · 02" },
        { asset: "tool", label: "示例工具丙", meta: "虚构展签 · 03" }
      ],
      slides: [
        { at: 0, active: 0, text: "示例策展人先说明器物甲的画面位置。" },
        { at: 1.35, active: 1, text: "示例策展人再把注意力移到织物乙。" },
        { at: 2.7, active: 2, text: "示例策展人最后比较工具丙。" }
      ],
      caption: "slides.at 使用场景内秒数，active 对应 exhibits 的零基索引。"
    },
    {
      asset: "figure", start: 4, end: 8, focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.03, panX: -0.03 }, { at: 4, zoom: 1.07, panX: 0.03 }],
      title: "示例策展人用第二组展品展开比较。",
      subtitle: "非当前展品降低亮度，当前展品保留细框和局部反光。",
      exhibits: [
        { asset: "figure", label: "示例造型甲", meta: "虚构展签 · 04" },
        { asset: "pattern", label: "示例纹样乙", meta: "虚构展签 · 05" },
        { asset: "landscape", label: "示例风景丙", meta: "虚构展签 · 06" }
      ],
      slides: [
        { at: 0, active: 0, text: "示例策展人先读取造型甲的轮廓。" },
        { at: 1.35, active: 1, text: "示例策展人再读取纹样乙的结构。" },
        { at: 2.7, active: 2, text: "示例策展人把风景丙纳入比较。" }
      ],
      caption: "展签文字是虚构标签，真实制作必须逐项核对来源和名称。"
    },
    {
      asset: "vessel", start: 8, end: 12, focal: [0.5, 0.46],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.06 }],
      title: "示例策展人把两组展品连成结论。",
      subtitle: "最后一面展墙复用资产，但重新安排讲解顺序。",
      exhibits: [
        { asset: "tool", label: "示例工具丙", meta: "虚构展签 · 03" },
        { asset: "vessel", label: "示例器物甲", meta: "虚构展签 · 01" },
        { asset: "landscape", label: "示例风景丙", meta: "虚构展签 · 06" }
      ],
      slides: [
        { at: 0, active: 0, text: "示例策展人先回看工具丙。" },
        { at: 1.35, active: 1, text: "示例策展人再对照器物甲。" },
        { at: 2.7, active: 2, text: "示例策展人用风景丙结束比较。" }
      ],
      caption: "本模板与 oil 共用装框、展签和反光绘制，只扩展多展品模式。"
    }
  ]
};
