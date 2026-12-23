window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 281104,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL DIARY • VISUAL TEMPLATE PREVIEW",
  colors: {
    desk: "#3a2419",
    deskLight: "#79513a",
    cover: "#25343a",
    paper: "#f1e8d5",
    paperEdge: "#cdbfa4",
    ink: "#263d63",
    rule: "#91a3b4",
    accent: "#b45f4a",
    ribbon: "#355e5a",
    light: "#ffd7a0"
  },
  scenes: [
    {
      kind: "write",
      start: 0,
      end: 4,
      date: "APRIL 03 • FICTIONAL DAY",
      title: "This page holds a small beginning.",
      note: "One quiet table, one unfinished thought.",
      camera: { zoom0: 1.02, zoom1: 1.09, rotation: -0.025 },
      lines: [
        { text: "I planted three seeds today.", at: 0.35, duration: 1.15, size: 43 },
        { text: "The smallest one woke first.", at: 1.75, duration: 1.05, size: 43 },
        { text: "I almost missed its green tip.", at: 3.00, duration: 0.85, size: 40 }
      ]
    },
    {
      kind: "tear",
      start: 4,
      end: 8,
      date: "APRIL 04 • FICTIONAL DAY",
      title: "A drop of water changes the page.",
      note: "The words stay, even when the ink travels.",
      camera: { zoom0: 1.13, zoom1: 1.04, rotation: 0.018 },
      tear: { at: 1.20, x: 792, y: 966, radius: 96 },
      lines: [
        { text: "Rain tapped on the window.", at: 0.10, duration: 0.70, size: 43 },
        { text: "I carried the pots inside.", at: 0.85, duration: 0.75, size: 43 },
        { text: "Water found the open page.", at: 1.75, duration: 0.80, size: 43 },
        { text: "Tomorrow still has room.", at: 2.85, duration: 0.75, size: 46, emphasis: true }
      ]
    },
    {
      kind: "close",
      start: 8,
      end: 12,
      date: "APRIL 05 • FICTIONAL DAY",
      title: "The final line leaves room for tomorrow.",
      note: "The pen rests; the notebook remains open.",
      camera: { zoom0: 1.03, zoom1: 0.88, rotation: -0.012 },
      lines: [
        { text: "A new leaf reached the light.", at: 0.30, duration: 1.00, size: 43 },
        { text: "I wrote down what changed.", at: 1.55, duration: 0.95, size: 43 },
        { text: "Then I made space for more.", at: 2.75, duration: 0.85, size: 46, emphasis: true }
      ]
    }
  ]
};
