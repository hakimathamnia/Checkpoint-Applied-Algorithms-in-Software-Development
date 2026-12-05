# Checkpoint – Applied Algorithms in Software Development

## Implementing Dijkstra's Algorithm in JavaScript

**Author:** Hakim Athamnia ([@hakimathamnia](https://github.com/hakimathamnia)) · GoMyCode – Applied Algorithms in Software Development

**Dijkstra's algorithm** finds the **shortest distance** from a starting vertex to every other vertex of a **weighted graph**, when all the weights are positive or zero. It is used for:
- GPS navigation (shortest route between two places);
- network routing (fastest path for data packets, as in the OSPF protocol);
- games (path finding for characters);
- logistics (cheapest delivery routes).

## Files

| File | Content |
|---|---|
| [`dijkstra.js`](dijkstra.js) | `dijkstra(graph, start)`, plus `shortestPath(graph, start, end)` (bonus) and the min-heap |
| [`example.js`](example.js) | The graph of the checkpoint + a road network example |
| [`test.js`](test.js) | 16 tests |

```bash
node example.js
node test.js
```

## Usage

```js
const { dijkstra } = require("./dijkstra");

const graph = {
  A: { B: 4, C: 2 },
  B: { A: 4, C: 5, D: 10 },
  C: { A: 2, B: 5, D: 3 },
  D: { B: 10, C: 3 },
};

dijkstra(graph, "A");
// { A: 0, B: 4, C: 2, D: 5 }
```

The function takes the graph in the format of the checkpoint (`{ vertex: { neighbor: weight } }`) and the starting vertex. It returns an object `{ vertex: shortest distance }`. A vertex that cannot be reached gets `Infinity`.

## How the algorithm works

1. **Initialization:** the distance of the start is 0, and every other distance is unknown (`Infinity`).
2. **Choose** the vertex with the **smallest known distance** that is not visited yet. Its distance is now **final**: every other path would start from a vertex that is already farther, and the weights are never negative, so it cannot become shorter.
3. **Relaxation:** for each neighbor, if `distance(vertex) + weight` is smaller than the neighbor's current distance, update it.
4. Repeat until every reachable vertex is visited.

### Step by step on the graph of the checkpoint (start = A)

| Step | Visited vertex | A | B | C | D | Comment |
|---|---|---|---|---|---|---|
| 0 | – | **0** | ∞ | ∞ | ∞ | start |
| 1 | A (0) | 0 | 4 | 2 | ∞ | A → B = 4, A → C = 2 |
| 2 | C (2) | 0 | 4 | **2** | 5 | C → D = 2 + 3 = 5. C → B = 2 + 5 = 7 > 4, so B is not changed |
| 3 | B (4) | 0 | **4** | 2 | 5 | B → D = 4 + 10 = 14 > 5, so D is not changed |
| 4 | D (5) | 0 | 4 | 2 | **5** | end |

Result: `{ A: 0, B: 4, C: 2, D: 5 }`. The shortest path to D is **A → C → D** (2 + 3 = 5). The direct-looking path through B costs 4 + 10 = 14.

## Implementation choices

- **Min-heap (priority queue):** to find the closest unvisited vertex quickly.
  - With a simple loop over all the vertices, each step costs O(V), and the whole algorithm O(V²).
  - With the heap, each step costs O(log V).
- **"Lazy" heap:** when a shorter distance is found, the vertex is added again to the heap instead of updating its old entry. The old, longer entries are skipped when they come out (`if (visited.has(vertex)) continue`). This keeps the code simple.
- **Checks of the input:**
  - a start vertex that is not in the graph throws an error;
  - so does a weight that is not a number;
  - so does a **negative weight**, because Dijkstra gives wrong results with negative weights. For those, Bellman-Ford is the right algorithm.
- The graph is **not modified**. Vertices that only appear as neighbors are also included in the result.
- **Bonus `shortestPath(graph, start, end)`:** the algorithm also remembers the **previous vertex** of each best path. Following these back from the end gives the full path:

```js
shortestPath(graph, "A", "D");
// { path: ["A", "C", "D"], distance: 5 }
```

### Complexity

| | |
|---|---|
| Time | **O((V + E) log V)** – each edge can add one entry to the heap, and each heap operation is O(log V) |
| Space | O(V + E) – distances, previous vertices, visited set and heap |

On a random graph of **10,000 vertices and 50,000 edges**, `dijkstra` runs in about **50 ms**.

## Real-world example (`node example.js`)

A road network between cities. The values are travel times in minutes, chosen for the demo (not real travel times). Some roads are one-way.

```
===== 2. Travel time from Algiers (minutes) =====
  Algiers      0 min
  Blida        50 min
  Tizi_Ouzou   100 min
  Bouira       110 min
  Medea        110 min
  Chlef        200 min
  Bejaia       240 min
  Setif        260 min
  Oran         350 min
  Constantine  360 min
  Tlemcen      460 min

Fastest route Algiers -> Constantine: Algiers -> Bouira -> Setif -> Constantine (360 min)
Route Tlemcen -> Algiers: no route (one-way roads) (Infinity)
```

## Tests (`node test.js`)

- **The graph of the checkpoint:**
  - from A: exactly `{ A: 0, B: 4, C: 2, D: 5 }`;
  - from D;
  - the shortest path A → C → D;
  - the graph is not modified.
- **Special cases:**
  - unreachable vertex (`Infinity`);
  - directed edges;
  - a vertex that only appears as a neighbor;
  - a longer path with a smaller total;
  - weights equal to 0;
  - a single vertex.
- **Invalid input:** unknown start, negative weight, weight that is not a number, graph that is not an object.
- **500 random graphs:** the results are compared with **Bellman-Ford**, a slower but simpler algorithm, and they are always the same.
- **Large graph:** 10,000 vertices and 50,000 edges.

```
All 16 tests passed.
```
