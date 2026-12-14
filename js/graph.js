// ---- Campus graph (REPLACE with your team's real campus map) ----
// NODES: every place a person can stand. Stops from stops.js MUST appear here with the same id.
//        Extra nodes with junction:true are corridor/path intersections (not tour stops).
//        x, y = position on the preview map (0-560 wide, 0-380 tall).
// EDGES: [from, to, options]. Paths are two-way.
//        options.accessible:false marks stairs (blocked when "accessible routes only" is on)
//        options.w = real distance in metres. If left out, it is measured from x/y using METERS_PER_UNIT.
const METERS_PER_UNIT = 0.5;

const NODES = [
  { id: "main-gate", x: 50,  y: 200 },
  { id: "j-court",   x: 190, y: 200, junction: true, label: "Courtyard" },
  { id: "j-ramp",    x: 130, y: 100, junction: true, label: "Ramp" },
  { id: "library",   x: 190, y: 60 },
  { id: "j-corr",    x: 350, y: 200, junction: true, label: "Main corridor" },
  { id: "class-101", x: 350, y: 90 },
  { id: "class-102", x: 500, y: 90 },
  { id: "comp-lab",  x: 500, y: 200 },
  { id: "canteen",   x: 350, y: 320 }
];

const EDGES = [
  ["main-gate", "j-court"],
  ["j-court", "library", { accessible: false, note: "Stairs" }],
  ["j-court", "j-ramp"],
  ["j-ramp", "library"],
  ["j-court", "j-corr"],
  ["j-corr", "class-101"],
  ["class-101", "class-102"],
  ["j-corr", "comp-lab"],
  ["comp-lab", "class-102"],
  ["j-corr", "canteen"]
];
