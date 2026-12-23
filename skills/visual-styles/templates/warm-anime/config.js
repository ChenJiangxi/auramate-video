window.STYLE_CONFIG = {
  style: "warm-anime",
  preview: true,
  seed: 5001,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "原创虚构角色与剧情 · WARM ANIME EXAMPLE · NOT FOR PRODUCTION",
  theme: { background: "#5b3833", text: "#fff4df", muted: "#e7c9b6" },
  requiredAssets: [
    { key: "kitchen", path: "assets/warm-kitchen.jpg", description: "原创暖色日漫场景一，为角色和反应框留空间。" },
    { key: "street", path: "assets/warm-street.jpg", description: "原创暖色日漫场景二，统一黄昏色温。" },
    { key: "hill", path: "assets/warm-hill.jpg", description: "原创暖色日漫场景三，作为翻页后的结尾。" },
    { key: "qing", path: "assets/warm-cast-qing.png", description: "原创虚构角色晴的透明立绘，不含真实人物肖像。" },
    { key: "he", path: "assets/warm-cast-he.png", description: "原创虚构角色禾的透明立绘，与角色晴画风一致。" }
  ],
  cast: [
    { id: "qing", name: "虚构角色晴", asset: "qing", side: "left", focal: [0.5, 0.28] },
    { id: "he", name: "虚构角色禾", asset: "he", side: "right", focal: [0.5, 0.28] }
  ],
  scenes: [
    {
      asset: "kitchen", start: 0, end: 4, defaults: false, focal: [0.5, 0.44],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.08 }],
      texts: [{ text: "虚构角色晴在厨房分享一个发现。", anchor: "title", from: 0.15, size: 48, color: "#fff4df", maxWidth: 0.82, box: "rgba(71,38,35,.7)" }],
      dialogue: [
        { speaker: "qing", from: 0.2, to: 1.9, text: "虚构角色晴告诉角色禾，自己把难题拆成了两个小步骤。" },
        { speaker: "he", from: 1.9, to: 3.9, text: "虚构角色禾回应角色晴，并建议先完成最容易验证的一步。" }
      ],
      reactions: [{ speaker: "he", from: 1.9, to: 3.4, at: [0.52, 0.3], text: "角色禾用反应框表示赞同。" }]
    },
    {
      asset: "street", start: 4, end: 8, defaults: false, focal: [0.5, 0.44],
      camera: [{ at: 0, zoom: 1.04, panX: -0.04 }, { at: 4, zoom: 1.09, panX: 0.04 }],
      texts: [{ text: "两位虚构角色在街角核对第一步。", anchor: "title", from: 0.15, size: 48, color: "#fff4df", maxWidth: 0.82, box: "rgba(71,38,35,.7)" }],
      dialogue: [
        { speaker: "he", from: 0.2, to: 1.9, text: "虚构角色禾确认第一步已经完成，并说出观察到的结果。" },
        { speaker: "qing", from: 1.9, to: 3.9, text: "虚构角色晴听完结果，决定调整原来的第二步。" }
      ],
      reactions: [{ speaker: "qing", from: 1.9, to: 3.4, at: [0.48, 0.3], text: "角色晴用反应框表现恍然大悟。" }]
    },
    {
      asset: "hill", start: 8, end: 12, defaults: false, focal: [0.5, 0.42],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.08, panY: -0.04 }],
      texts: [{ text: "两位虚构角色在山坡完成这段故事。", anchor: "title", from: 0.15, size: 48, color: "#fff4df", maxWidth: 0.82, box: "rgba(71,38,35,.7)" }],
      dialogue: [
        { speaker: "qing", from: 0.2, to: 1.9, text: "虚构角色晴总结这次尝试，并感谢角色禾保留了不同意见。" },
        { speaker: "he", from: 1.9, to: 3.9, text: "虚构角色禾回应角色晴，约定下次也先验证再下结论。" }
      ],
      reactions: [{ speaker: "he", from: 1.9, to: 3.5, at: [0.52, 0.3], text: "角色禾用反应框温暖收尾。" }]
    }
  ]
};
