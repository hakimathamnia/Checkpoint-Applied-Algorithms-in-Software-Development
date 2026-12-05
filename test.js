// =====================================================
//  Tests of Dijkstra's algorithm
//  Run with: node test.js
// =====================================================

const assert = require("assert");
const { dijkstra, shortestPath } = require("./dijkstra");

let passed = 0;
function test(description, fn) {
  fn();
  console.log(`  ✔ ${description}`);
  passed++;
}

// Bellman-Ford: a slower but simpler algorithm (O(V × E)), used here only
// to check the results of Dijkstra on random graphs.
function bellmanFord(graph, start) {
  const vertices = new Set(Object.keys(graph));
  Object.values(graph).forEach(n => Object.keys(n).forEach(v => vertices.add(v)));
  const dist = {};
  vertices.forEach(v => (dist[v] = Infinity));
  dist[start] = 0;
  for (let i = 0; i < vertices.size - 1; i++) {
    for (const [u, neighbors] of Object.entries(graph)) {
      for (const [v, w] of Object.entries(neighbors)) {
        if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
      }
    }
  }
  return dist;
}

function randomGraph(n, edges) {
  const graph = {};
  for (let i = 0; i < n; i++) graph[`V${i}`] = {};
  for (let i = 0; i < edges; i++) {
    const a = Math.floor(Math.random() * n);
    const b = Math.floor(Math.random() * n);
    if (a !== b) graph[`V${a}`][`V${b}`] = Math.floor(Math.random() * 50);
  }
  return graph;
}

const graph = {
  A: { B: 4, C: 2 },
  B: { A: 4, C: 5, D: 10 },
  C: { A: 2, B: 5, D: 3 },
  D: { B: 10, C: 3 },
};

console.log("Graph of the checkpoint");
test("dijkstra(graph, 'A') returns { A: 0, B: 4, C: 2, D: 5 }", () => {
  assert.deepStrictEqual(dijkstra(graph, "A"), { A: 0, B: 4, C: 2, D: 5 });
});
test("from another start: dijkstra(graph, 'D')", () => {
  assert.deepStrictEqual(dijkstra(graph, "D"), { A: 5, B: 8, C: 3, D: 0 });
});
test("shortest path A -> D goes through C", () => {
  assert.deepStrictEqual(shortestPath(graph, "A", "D"), { path: ["A", "C", "D"], distance: 5 });
});
test("the graph is not modified", () => {
  const copy = JSON.parse(JSON.stringify(graph));
  dijkstra(graph, "A");
  assert.deepStrictEqual(graph, copy);
});

console.log("\nSpecial cases");
test("unreachable vertex -> Infinity, empty path", () => {
  const g = { A: { B: 1 }, B: {}, C: { A: 1 } };
  assert.deepStrictEqual(dijkstra(g, "A"), { A: 0, B: 1, C: Infinity });
  assert.deepStrictEqual(shortestPath(g, "A", "C"), { path: [], distance: Infinity });
});
test("directed graph: the direction of the edges is respected", () => {
  const g = { A: { B: 1 }, B: { C: 1 }, C: {} };
  assert.deepStrictEqual(dijkstra(g, "C"), { A: Infinity, B: Infinity, C: 0 });
});
test("a vertex that only appears as a neighbor is included", () => {
  assert.deepStrictEqual(dijkstra({ A: { Z: 7 } }, "A"), { A: 0, Z: 7 });
});
test("a longer path with a smaller total wins", () => {
  const g = { A: { B: 1, D: 10 }, B: { C: 1 }, C: { D: 1 }, D: {} };
  assert.strictEqual(dijkstra(g, "A").D, 3);
  assert.deepStrictEqual(shortestPath(g, "A", "D").path, ["A", "B", "C", "D"]);
});
test("edges with weight 0", () => {
  assert.deepStrictEqual(dijkstra({ A: { B: 0 }, B: { C: 0 }, C: {} }, "A"), { A: 0, B: 0, C: 0 });
});
test("single vertex", () => assert.deepStrictEqual(dijkstra({ A: {} }, "A"), { A: 0 }));

console.log("\nInvalid input");
test("unknown start vertex", () => assert.throws(() => dijkstra(graph, "X"), /not in the graph/));
test("negative weight is refused", () => assert.throws(() => dijkstra({ A: { B: -2 }, B: {} }, "A"), /Negative/));
test("weight that is not a number", () => assert.throws(() => dijkstra({ A: { B: "4" } }, "A"), /number/));
test("graph that is not an object", () => assert.throws(() => dijkstra(null, "A")));

console.log("\nRandom graphs");
test("500 random graphs: Dijkstra = Bellman-Ford", () => {
  for (let i = 0; i < 500; i++) {
    const g = randomGraph(2 + (i % 15), 3 + (i % 40));
    const start = "V0";
    assert.deepStrictEqual(dijkstra(g, start), bellmanFord(g, start));
  }
});
test("large graph: 10,000 vertices and 50,000 edges in less than 1 second", () => {
  const g = randomGraph(10000, 50000);
  const t0 = Date.now();
  dijkstra(g, "V0");
  assert.ok(Date.now() - t0 < 1000);
});

console.log(`\nAll ${passed} tests passed.`);
