window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 320132,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL PAPER-BOAT CLUB • TORN-PAPER VISUAL FIXTURE",
  colors: {
    background: "#e8d9c8",
    paper: "#fff8eb",
    ink: "#432e50",
    muted: "#7a687e",
    rose: "#d94e68",
    yellow: "#f5cf67",
    blue: "#bcd9e8",
    green: "#c9dfb9",
    lavender: "#d9c8e8",
    apricot: "#f2c6a5",
    cream: "#fff2cf"
  },
  timeline: [
    { label: "Imagine", note: "Sketch a question", color: "#f5cf67" },
    { label: "Build", note: "Test a small hull", color: "#bcd9e8" },
    { label: "Share", note: "Pass on the kit", color: "#c9dfb9" }
  ],
  scenes: [
    {
      kind: "panels",
      start: 0,
      end: 4,
      section: "01 • FIRST FOLD",
      title: "A small mascot opens the boat-making page.",
      subtitle: "Torn panels introduce one fictional club project.",
      mascot: [830, 1220, 0.72, "wave"],
      panels: [
        { heading: "A question becomes a sketch", body: "The imaginary crew draws a boat before choosing any materials.", color: "#f5cf67", icon: "sketch", at: 0.15, from: [70, 390, 920, 610], to: [70, 390, 920, 610] },
        { heading: "One fold at a time", body: "The next note keeps the task small.", color: "#fff8eb", icon: "boat", at: 0.85, from: [80, 1060, 610, 260], to: [80, 1060, 610, 260] }
      ]
    },
    {
      kind: "reflow",
      start: 4,
      end: 8,
      section: "02 • TEST AND REPAIR",
      title: "The comic panels reflow around the next action.",
      subtitle: "Three notes move from a stack into a readable vertical layout.",
      mascot: [865, 1310, 0.62, "point"],
      panels: [
        { heading: "Sketch", body: "Mark the hull shape.", color: "#f5cf67", icon: "sketch", at: 0.10, from: [190, 500, 700, 330], to: [65, 420, 445, 390] },
        { heading: "Test", body: "Try a small sink.", color: "#bcd9e8", icon: "test", at: 0.35, from: [160, 650, 700, 330], to: [570, 420, 445, 390] },
        { heading: "Repair", body: "Change one fold.", color: "#d9c8e8", icon: "tools", at: 0.60, from: [130, 800, 700, 330], to: [230, 875, 620, 360] }
      ]
    },
    {
      kind: "timeline",
      start: 8,
      end: 12,
      section: "03 • SHARE THE KIT",
      title: "The mascot hops across a reflowing timeline.",
      subtitle: "The milestones turn from a straight row into steps for the vertical screen.",
      timelineAt: 0.45,
      panels: [
        { heading: "The finished kit leaves room for another crew", body: "A sketch, a test record, and a small repair note travel together.", color: "#c9dfb9", icon: "share", at: 0.15, from: [85, 390, 910, 570], to: [85, 390, 910, 570] }
      ]
    }
  ]
};
