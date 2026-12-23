window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 380219,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL PRACTICE SHEET • NOT AN ASSESSMENT",
  text: {
    sheet: "CLUB PRACTICE CARD",
    candidate: "PAPER BOAT CLUB • SESSION 04",
    instruction: "Fill one oval, then review the reasoning.",
    corrected: "CHECK THE ORDER",
    reviewed: "REVIEWED",
    summary: "Every correction stays visible."
  },
  colors: {
    background: "#dce5e5",
    paper: "#fffef9",
    ink: "#20292e",
    muted: "#718087",
    teal: "#247b88",
    pencil: "#3e464b",
    yellow: "#efc84a",
    red: "#ce3d3d",
    paleTeal: "#e7f2f2"
  },
  scenes: [
    {
      kind: "solve",
      start: 0,
      end: 4,
      section: "01 • BUILD ORDER",
      title: "The crew marks its first build step.",
      prompt: "Which step opens the club's boat-making checklist?",
      options: ["Sketch the hull", "Paint the sail", "Name the boat", "Launch the boat"],
      selected: 0,
      correct: 0,
      fillAt: 0.75,
      reviewAt: 2.25,
      note: "Sketch first!",
      doodles: [{ type: "star", x: 866, y: 528, scale: 1.0, at: 1.55 }]
    },
    {
      kind: "review",
      start: 4,
      end: 8,
      section: "02 • TEST ORDER",
      title: "A red correction changes the next attempt.",
      prompt: "What should the crew do before a full-water launch?",
      options: ["Add decorations", "Run a small sink test", "Race two boats", "Pack the supplies"],
      selected: 0,
      correct: 1,
      fillAt: 0.55,
      reviewAt: 1.90,
      note: "Test small first",
      doodles: [{ type: "bulb", x: 860, y: 530, scale: 1.0, at: 1.10 }]
    },
    {
      kind: "summary",
      start: 8,
      end: 12,
      section: "03 • REVIEW LOG",
      title: "The practice sheet keeps every correction.",
      note: "Corrections are part of the build.",
      summaryRows: [
        { label: "Sketch", answer: "A", note: "kept" },
        { label: "Sink test", answer: "B", note: "corrected" },
        { label: "Launch", answer: "C", note: "next" }
      ],
      doodles: [{ type: "rocket", x: 842, y: 1290, scale: 1.1, at: 1.25 }]
    }
  ]
};
