// =====================================================
//  Dijkstra's Algorithm in JavaScript
//  Author: Hakim Athamnia
//
//  Finds the shortest distance from a starting vertex to every
//  other vertex of a weighted graph (weights must be >= 0).
//  V = number of vertices, E = number of edges
// =====================================================

// ---------- Min-heap (priority queue) ----------
// Always gives back the vertex with the smallest known distance in O(log n).
class MinHeap {
  constructor() {
    this.items = []; // [distance, vertex]
  }

  get size() {
    return this.items.length;
  }

  push(distance, vertex) {
    this.items.push([distance, vertex]);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.items[parent][0] <= this.items[i][0]) break;
      [this.items[parent], this.items[i]] = [this.items[i], this.items[parent]];
      i = parent;
    }
  }

  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let smallest = i;
        if (left < this.items.length && this.items[left][0] < this.items[smallest][0]) smallest = left;
        if (right < this.items.length && this.items[right][0] < this.items[smallest][0]) smallest = right;
        if (smallest === i) break;
        [this.items[smallest], this.items[i]] = [this.items[i], this.items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

// ---------- Checks of the input ----------
function validate(graph, start) {
  if (graph === null || typeof graph !== "object" || Array.isArray(graph)) {
    throw new Error("The graph must be an object: { vertex: { neighbor: weight } }");
  }
  if (!(start in graph)) {
    throw new Error(`The start vertex "${start}" is not in the graph`);
  }
  for (const [vertex, neighbors] of Object.entries(graph)) {
    for (const [neighbor, weight] of Object.entries(neighbors)) {
      if (typeof weight !== "number" || Number.isNaN(weight)) {
        throw new Error(`The weight of ${vertex} -> ${neighbor} must be a number`);
      }
      if (weight < 0) {
        // Dijkstra supposes that a path can never become shorter by adding an edge
        throw new Error(`Negative weight on ${vertex} -> ${neighbor}: Dijkstra needs weights >= 0`);
      }
    }
  }
}

// All the vertices, including the ones that only appear as neighbors
function allVertices(graph) {
  const vertices = new Set(Object.keys(graph));
  for (const neighbors of Object.values(graph)) {
    for (const neighbor of Object.keys(neighbors)) vertices.add(neighbor);
  }
  return vertices;
}

// ---------- Dijkstra with the previous vertex of each path ----------
function dijkstraWithPaths(graph, start) {
  validate(graph, start);

  // 1. Every distance is unknown (Infinity), except the start (0)
  const distances = {};
  const previous = {};
  for (const vertex of allVertices(graph)) {
    distances[vertex] = Infinity;
    previous[vertex] = null;
  }
  distances[start] = 0;

  const visited = new Set();
  const heap = new MinHeap();
  heap.push(0, start);

  // 2. Always continue from the closest vertex not visited yet
  while (heap.size > 0) {
    const [distance, vertex] = heap.pop();

    // The heap can contain old, longer distances of a vertex: they are skipped
    if (visited.has(vertex)) continue;
    visited.add(vertex); // its shortest distance is now final

    // 3. "Relaxation": does going through this vertex give a shorter path to a neighbor?
    for (const [neighbor, weight] of Object.entries(graph[vertex] || {})) {
      const newDistance = distance + weight;
      if (newDistance < distances[neighbor]) {
        distances[neighbor] = newDistance;
        previous[neighbor] = vertex;
        heap.push(newDistance, neighbor);
      }
    }
  }

  return { distances, previous };
}

// ---------- Function asked by the checkpoint ----------
// Returns { vertex: shortest distance from start }.
// A vertex that cannot be reached gets Infinity.
// Time: O((V + E) log V) – Space: O(V + E)
function dijkstra(graph, start) {
  return dijkstraWithPaths(graph, start).distances;
}

// ---------- Bonus: the shortest path itself ----------
// Follows the "previous" vertices back from the end to the start.
function shortestPath(graph, start, end) {
  const { distances, previous } = dijkstraWithPaths(graph, start);
  if (!(end in distances)) throw new Error(`The end vertex "${end}" is not in the graph`);
  if (distances[end] === Infinity) return { path: [], distance: Infinity };

  const path = [];
  for (let vertex = end; vertex !== null; vertex = previous[vertex]) {
    path.unshift(vertex);
  }
  return { path, distance: distances[end] };
}

module.exports = { dijkstra, dijkstraWithPaths, shortestPath, MinHeap };
