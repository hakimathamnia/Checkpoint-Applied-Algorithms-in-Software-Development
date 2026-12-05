// =====================================================
//  Examples
//  Run with: node example.js
// =====================================================

const { dijkstra, shortestPath } = require("./dijkstra");

// ---------- 1. Graph of the checkpoint ----------
const graph = {
  A: { B: 4, C: 2 },
  B: { A: 4, C: 5, D: 10 },
  C: { A: 2, B: 5, D: 3 },
  D: { B: 10, C: 3 },
};

console.log("===== 1. Graph of the checkpoint =====");
console.log("dijkstra(graph, 'A') =", dijkstra(graph, "A"));

for (const end of ["B", "C", "D"]) {
  const { path, distance } = shortestPath(graph, "A", end);
  console.log(`  A -> ${end}: ${path.join(" -> ")} (distance ${distance})`);
}

// ---------- 2. Real-world example: travel time between cities ----------
// (minutes, example values chosen for the demo, not real travel times)
// One-way roads are possible: Oran -> Tlemcen exists, but not the opposite direction.
const roads = {
  Algiers:     { Blida: 50, Tizi_Ouzou: 100, Bouira: 110 },
  Blida:       { Algiers: 50, Medea: 60, Chlef: 150 },
  Tizi_Ouzou:  { Algiers: 100, Bouira: 70, Bejaia: 140 },
  Bouira:      { Algiers: 110, Tizi_Ouzou: 70, Setif: 150, Bejaia: 130 },
  Medea:       { Blida: 60, Chlef: 140 },
  Chlef:       { Blida: 150, Medea: 140, Oran: 150 },
  Bejaia:      { Tizi_Ouzou: 140, Bouira: 130, Setif: 120 },
  Setif:       { Bouira: 150, Bejaia: 120, Constantine: 100 },
  Constantine: { Setif: 100 },
  Oran:        { Chlef: 150, Tlemcen: 110 },
  Tlemcen:     {},
};

console.log("\n===== 2. Travel time from Algiers (minutes) =====");
const times = dijkstra(roads, "Algiers");
Object.entries(times)
  .sort((a, b) => a[1] - b[1])
  .forEach(([city, minutes]) => console.log(`  ${city.padEnd(12)} ${minutes} min`));

const trip = shortestPath(roads, "Algiers", "Constantine");
console.log(`\nFastest route Algiers -> Constantine: ${trip.path.join(" -> ")} (${trip.distance} min)`);

const back = shortestPath(roads, "Tlemcen", "Algiers");
console.log(`Route Tlemcen -> Algiers: ${back.path.length ? back.path.join(" -> ") : "no route (one-way roads)"} (${back.distance})`);
