window.STYLE_CONFIG = {
  style: "gold-cinema",
  preview: true,
  seed: 2001,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构数据示例 · EXAMPLE VALUES · NOT FOR PRODUCTION",
  theme: { background: "#050607", text: "#f1eadc", muted: "#bdb3a1" },
  requiredAssets: [
    { key: "hall", path: "assets/gold-hall.jpg", description: "黑金电影感空间底图一，暗部足够承托图表。" },
    { key: "stairs", path: "assets/gold-stairs.jpg", description: "黑金电影感空间底图二，金色光源方向一致。" },
    { key: "arch", path: "assets/gold-arch.jpg", description: "黑金电影感空间底图三，保留中央图表暗区。" }
  ],
  scenes: [
    {
      asset: "hall", start: 0, end: 4, transition: 0.7, focal: [0.5, 0.44],
      camera: [{ at: 0, zoom: 1.06 }, { at: 4, zoom: 1.12 }],
      title: "示例报告先比较三个虚构维度。",
      subtitle: "所有数值仅演示横向条形图的读取方式。",
      chart: { title: "示例配置比较三个虚构维度。", labels: ["虚构维度甲", "虚构维度乙", "虚构维度丙"], values: [2, 4, 3], max: 5, unit: " 项" },
      caption: "图表使用同一金色编码数值大小，文字保持象牙白。"
    },
    {
      asset: "stairs", start: 4, end: 8, transition: 0.7, focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.04, panX: -0.08 }, { at: 4, zoom: 1.11, panX: 0.08 }],
      title: "示例报告再比较另一组虚构维度。",
      subtitle: "条形从共同基线生长，标签与数值始终可读。",
      chart: { title: "示例配置展示另一组虚构数值。", labels: ["虚构项目甲", "虚构项目乙", "虚构项目丙"], values: [3, 2, 5], max: 5, unit: " 项" },
      caption: "真实制作必须替换为已锁定来源的数据，不能沿用示例值。"
    },
    {
      asset: "arch", start: 8, end: 12, transition: 0.7, focal: [0.52, 0.44],
      camera: [{ at: 0, zoom: 1.05 }, { at: 4, zoom: 1.1, panY: -0.05 }],
      title: "示例报告把结论留在黑金空间里。",
      subtitle: "末幕保持相同单轴范围，避免跨幕误读。",
      chart: { title: "示例配置保持相同的五单位刻度。", labels: ["虚构项目甲", "虚构项目乙", "虚构项目丙"], values: [4, 3, 4], max: 5, unit: " 项" },
      caption: "三幕图表均为界面示例，不是测评结论或事实陈述。"
    }
  ]
};
