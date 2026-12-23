window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 150715,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL WORKING PAPER • ILLUSTRATIVE SESSION COUNTS",
  colors: {
    desk: "#3d4851",
    paper: "#f7f3e9",
    ink: "#292823",
    muted: "#6c6a62",
    red: "#bb3837",
    yellow: "#f4dd4c",
    blue: "#526f91",
    green: "#527965",
    gray: "#aaa69b",
    note: "#f6e5a4"
  },
  document: {
    journal: "STUDIO METHODS • WORKING NOTE 07",
    title: "How a Shared Reading Table Changes Participation",
    subtitle: "A fictional observation exercise in twelve imaginary sessions",
    authors: "The Neighborhood Learning Club • Example authors",
    abstract: "This fictional exercise asks whether a shared table changes how often quieter participants offer an idea. The counts below exist only to demonstrate the visual template.",
    keywords: "shared reading; observation; facilitation; fictional data",
    sections: [
      {
        heading: "1. A small observation plan",
        body: "The imaginary club rearranges one room and keeps the same reading list. Facilitators note who speaks, when materials move, and whether a participant invites another person into the discussion."
      },
      {
        heading: "2. Limits stay in the method",
        body: "Twelve invented sessions cannot support a general claim. The exercise demonstrates why the setting, count, and limitation should remain visible beside every chart."
      }
    ],
    chart: {
      title: "Ideas offered by quieter participants",
      caption: "Invented counts from three fictional sessions; not a measured effect.",
      max: 10,
      revealAt: 4.35,
      values: [
        { label: "Session A", value: 3 },
        { label: "Session B", value: 7 },
        { label: "Session C", value: 5 }
      ]
    },
    conclusion: {
      heading: "3. Read the chart with its setting",
      body: "A taller bar describes one configured session, not a universal result. Keep the fictional label and inspect the observation plan before interpreting a difference."
    }
  },
  scenes: [
    {
      kind: "overview",
      start: 0,
      end: 4,
      title: "The research question appears before the numbers.",
      camera: { x: 500, y: 400, zoom: 0.88, rotation: -0.035 },
      highlights: [
        { target: "title", at: 0.55, duration: 0.65 },
        { target: "abstract", at: 1.65, duration: 0.75 }
      ],
      annotations: [
        { target: "abstract", at: 2.55, text: "Question first", dx: 38, dy: 68 }
      ]
    },
    {
      kind: "chart",
      start: 4,
      end: 8,
      title: "The chart keeps its fictional session labels.",
      camera: { x: 725, y: 770, zoom: 1.28, rotation: 0.022 },
      highlights: [
        { target: "chart", at: 0.25, duration: 0.70 },
        { target: "section0", at: 2.25, duration: 0.60 }
      ],
      annotations: [
        { target: "chart", at: 2.60, text: "Counts, not proof", dx: -250, dy: 150 }
      ]
    },
    {
      kind: "notes",
      start: 8,
      end: 12,
      title: "The final annotation protects the limitation.",
      camera: { x: 520, y: 1050, zoom: 1.02, rotation: -0.018 },
      highlights: [
        { target: "section1", at: 0.35, duration: 0.70 },
        { target: "conclusion", at: 1.45, duration: 0.70 }
      ],
      annotations: [
        { target: "conclusion", at: 2.35, text: "Keep the limitation", dx: -250, dy: 95 }
      ]
    }
  ]
};
