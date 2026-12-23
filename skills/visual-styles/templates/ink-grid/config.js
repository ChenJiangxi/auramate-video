window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 210921,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL EXERCISE DATA • NOT MEASURED RESULTS",
  colors: {
    background: "#07090d",
    grid: "#252a32",
    ink: "#e8e1d1",
    muted: "#8d8a82",
    gold: "#d9bb72",
    cyan: "#77c8d8",
    coral: "#d87560",
    violet: "#ab91c8"
  },
  data: {
    graph: {
      nodes: [
        { id: "Q", label: "Question", x: 0.50, y: 0.10, value: 1 },
        { id: "A", label: "Sketch", x: 0.20, y: 0.42, value: 4 },
        { id: "B", label: "Build", x: 0.50, y: 0.48, value: 2 },
        { id: "C", label: "Test", x: 0.80, y: 0.42, value: 3 },
        { id: "D", label: "Repair", x: 0.34, y: 0.82, value: 2 },
        { id: "E", label: "Share", x: 0.68, y: 0.82, value: 6 }
      ],
      edges: [
        { from: "Q", to: "A", weight: 0.8 },
        { from: "Q", to: "B", weight: 0.6 },
        { from: "Q", to: "C", weight: 0.7 },
        { from: "A", to: "B", weight: 1.0 },
        { from: "B", to: "C", weight: 0.8 },
        { from: "A", to: "D", weight: 0.5 },
        { from: "C", to: "E", weight: 0.9 },
        { from: "D", to: "E", weight: 0.7 },
        { from: "B", to: "D", weight: 0.4 }
      ]
    },
    rings: {
      title: "FICTIONAL KIT INVENTORY",
      items: [
        { label: "Paper folds", value: 8, max: 10 },
        { label: "Sink trials", value: 6, max: 10 },
        { label: "Shared kits", value: 4, max: 10 },
        { label: "Open questions", value: 3, max: 10 }
      ]
    },
    matrix: {
      title: "FICTIONAL EXERCISE WEIGHTS",
      rowLabels: ["R1", "R2", "R3", "R4", "R5", "R6"],
      columnLabels: ["A", "B", "C", "D", "E", "F"],
      max: 10,
      values: [
        [1, 3, 5, 2, 0, 4],
        [2, 5, 7, 3, 1, 4],
        [1, 4, 8, 6, 2, 3],
        [0, 3, 6, 8, 5, 2],
        [2, 2, 4, 7, 8, 5],
        [1, 1, 3, 5, 7, 9]
      ]
    }
  },
  scenes: [
    { kind: "graph", start: 0, end: 4, kicker: "01 • RELATION GRAPH", title: "The graph connects each workshop action.", note: "Line width is a fictional exercise weight; node numbers are configured counts." },
    { kind: "rings", start: 4, end: 8, kicker: "02 • INVENTORY RINGS", title: "Concentric rings compare the fictional kit.", note: "Each arc uses its own configured value and maximum of ten." },
    { kind: "matrix", start: 8, end: 12, kicker: "03 • EXERCISE MATRIX", title: "The matrix reveals which column carries weight.", note: "Row sums are calculated from the same fictional matrix, never invented separately." }
  ]
};
