window.STYLE_CONFIG = {
  style: "ai-drama",
  preview: true,
  seed: 5201,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "原创虚构角色与剧情 · AI DRAMA EXAMPLE · NOT FOR PRODUCTION",
  theme: { background: "#12101f", text: "#f4eefc", muted: "#c9badc" },
  requiredAssets: [
    { key: "station", path: "assets/drama-station.jpg", description: "原创虚构漫剧场景一，留出左右角色站位。" },
    { key: "corridor", path: "assets/drama-corridor.jpg", description: "原创虚构漫剧场景二，透视与角色比例一致。" },
    { key: "rooftop", path: "assets/drama-rooftop.jpg", description: "原创虚构漫剧场景三，为结尾对白保留暗部。" },
    { key: "jia", path: "assets/cast-jia.png", description: "原创虚构角色甲透明立绘，不含真实人物肖像。" },
    { key: "yi", path: "assets/cast-yi.png", description: "原创虚构角色乙透明立绘，与角色甲画风一致。" }
  ],
  cast: [
    { id: "jia", name: "虚构角色甲", asset: "jia", side: "left", focal: [0.5, 0.28] },
    { id: "yi", name: "虚构角色乙", asset: "yi", side: "right", focal: [0.5, 0.28] }
  ],
  scenes: [
    {
      asset: "station", start: 0, end: 4, defaults: false, focal: [0.5, 0.43],
      camera: [{ at: 0, zoom: 1.04 }, { at: 4, zoom: 1.09 }],
      texts: [{ text: "虚构角色甲在车站提出一个请求。", anchor: "title", from: 0.15, size: 50, color: "#f4eefc", maxWidth: 0.82, box: "rgba(18,17,32,.72)" }],
      dialogue: [
        { speaker: "jia", from: 0.2, to: 1.9, text: "虚构角色甲请求角色乙一起核对刚才发现的线索。" },
        { speaker: "yi", from: 1.9, to: 3.9, text: "虚构角色乙答应核对线索，但要求先说明判断依据。" }
      ]
    },
    {
      asset: "corridor", start: 4, end: 8, defaults: false, focal: [0.48, 0.44],
      camera: [{ at: 0, zoom: 1.03, panX: -0.04 }, { at: 4, zoom: 1.1, panX: 0.04 }],
      texts: [{ text: "虚构角色乙在走廊里追问证据。", anchor: "title", from: 0.15, size: 50, color: "#f4eefc", maxWidth: 0.82, box: "rgba(18,17,32,.72)" }],
      dialogue: [
        { speaker: "yi", from: 0.2, to: 1.9, text: "虚构角色乙指出当前线索只能说明位置，不能说明动机。" },
        { speaker: "jia", from: 1.9, to: 3.9, text: "虚构角色甲接受限制，并建议回到现场寻找第二份依据。" }
      ]
    },
    {
      asset: "rooftop", start: 8, end: 12, defaults: false, focal: [0.52, 0.42],
      camera: [{ at: 0, zoom: 1.04 }, { at: 4, zoom: 1.08, panY: -0.04 }],
      texts: [{ text: "两位虚构角色在屋顶确认下一步。", anchor: "title", from: 0.15, size: 50, color: "#f4eefc", maxWidth: 0.82, box: "rgba(18,17,32,.72)" }],
      dialogue: [
        { speaker: "jia", from: 0.2, to: 1.9, text: "虚构角色甲决定把未经证实的猜测从结论中删掉。" },
        { speaker: "yi", from: 1.9, to: 3.9, text: "虚构角色乙同意先验证事实，再完成这段原创故事。" }
      ]
    }
  ]
};
