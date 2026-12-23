window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 601206,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL CASE FILE • NO REAL PEOPLE OR EVENTS",
  colors: {
    desk: "#24150e",
    paper: "#eee5d2",
    envelope: "#a87945",
    cork: "#8e653e",
    ink: "#28231d",
    muted: "#746b5e",
    red: "#ad302b",
    pen: "#263d62",
    tape: "#e5d7b5",
    white: "#f8f2e6"
  },
  caseFile: {
    id: "CASE G-017",
    title: "The Missing Garden Key",
    subject: "Community greenhouse • fictional inquiry",
    status: "OPEN FOR REVIEW",
    reportFields: [
      { label: "Last seen", value: "Potting bench" },
      { label: "Owner", value: "Garden club" },
      { label: "Clues", value: "Three objects" },
      { label: "Next step", value: "Compare the links" }
    ],
    stamp: "REVIEWED",
    conclusion: "The brass tag, blue thread, and gate note belong to one repair kit."
  },
  evidence: [
    {
      id: "A",
      title: "Brass tag",
      value: "A-17",
      caption: "Found beside the empty hook",
      kind: "key",
      at: 4.25,
      board: [220, 610],
      rotation: -0.045
    },
    {
      id: "B",
      title: "Blue thread",
      value: "COTTON",
      caption: "Same color as the repair roll",
      kind: "thread",
      at: 5.15,
      board: [540, 570],
      rotation: 0.035
    },
    {
      id: "C",
      title: "Gate note",
      value: "SHIFT 02",
      caption: "A reminder to return the kit",
      kind: "map",
      at: 6.15,
      board: [850, 625],
      rotation: -0.025
    }
  ],
  links: [
    { from: "A", to: "B", at: 8.75 },
    { from: "B", to: "C", at: 9.65 },
    { from: "C", to: "A", at: 10.45 }
  ],
  scenes: [
    {
      kind: "report",
      start: 0,
      end: 4,
      title: "A fictional report opens the garden-key case.",
      camera: { zoom0: 0.98, zoom1: 1.035, x: 540, y: 930 },
      stampAt: 2.85
    },
    {
      kind: "evidence",
      start: 4,
      end: 8,
      title: "Three evidence cards add details to the case.",
      camera: { zoom0: 1.025, zoom1: 1.0, x: 540, y: 930 }
    },
    {
      kind: "board",
      start: 8,
      end: 12,
      title: "The board links every clue to one repair kit.",
      camera: { zoom0: 1.03, zoom1: 0.96, x: 540, y: 900 }
    }
  ]
};
