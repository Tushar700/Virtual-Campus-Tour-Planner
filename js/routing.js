// ---- Graph, min-heap, Dijkstra, route planning, map drawing ----
const NODE = Object.fromEntries(NODES.map(n => [n.id, n]));

// Adjacency list: id -> [{ to, w, accessible }]
const ADJ = {};
NODES.forEach(n => ADJ[n.id] = []);
EDGES.forEach(([a, b, o = {}]) => {
  const w = o.w ?? Math.hypot(NODE[a].x - NODE[b].x, NODE[a].y - NODE[b].y) * METERS_PER_UNIT;
  const e = { w, accessible: o.accessible !== false };
  ADJ[a].push({ to: b, ...e });
  ADJ[b].push({ to: a, ...e });
});

function edgeLength(a, b) {                  // metres along one direct path
  return Math.round(ADJ[a].find(e => e.to === b).w);
}

function labelOf(id) {
  const s = STOPS.find(x => x.id === id);
  return s ? s.name : (NODE[id] && NODE[id].label) || id;
}

// Binary min-heap: push/pop are O(log n)
class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(item, pri) {
    const a = this.a; a.push([pri, item]);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]]; i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}

// Dijkstra from src. opts.accessibleOnly skips stair edges. Stops early when dst is settled.
function dijkstra(src, dst, opts = {}) {
  const dist = {}, prev = {};
  NODES.forEach(n => dist[n.id] = Infinity);
  dist[src] = 0;
  const heap = new MinHeap(); heap.push(src, 0);
  while (heap.size) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue;            // stale entry
    if (u === dst) break;
    for (const e of ADJ[u]) {
      if (opts.accessibleOnly && !e.accessible) continue;
      const nd = d + e.w;
      if (nd < dist[e.to]) { dist[e.to] = nd; prev[e.to] = u; heap.push(e.to, nd); }
    }
  }
  return { dist, prev };
}

function shortestPath(src, dst, opts) {
  const { dist, prev } = dijkstra(src, dst, opts);
  if (dist[dst] === Infinity) return null;
  const path = [dst];
  while (path[0] !== src) path.unshift(prev[path[0]]);
  return { path, distance: dist[dst] };
}

// Route through the stops in the order given. Returns { ok, legs, nodes, total } or { ok:false, from, to }.
function planRoute(stopIds, opts) {
  const legs = [];
  for (let i = 1; i < stopIds.length; i++) {
    const r = shortestPath(stopIds[i - 1], stopIds[i], opts);
    if (!r) return { ok: false, from: stopIds[i - 1], to: stopIds[i] };
    legs.push({ from: stopIds[i - 1], to: stopIds[i], ...r });
  }
  const nodes = legs.length ? legs.reduce((acc, l) => acc.concat(l.path.slice(1)), [legs[0].path[0]]) : [];
  return { ok: true, legs, nodes, total: legs.reduce((s, l) => s + l.distance, 0) };
}

// Nearest-neighbour heuristic: keep the first stop, then always visit the closest unvisited one.
// (Finding the true best order is the Travelling Salesman Problem, which is NP-hard.)
function optimizeOrder(stopIds, opts) {
  if (stopIds.length < 3) return stopIds.slice();
  const order = [stopIds[0]], left = stopIds.slice(1);
  while (left.length) {
    const { dist } = dijkstra(order[order.length - 1], null, opts);
    left.sort((a, b) => dist[a] - dist[b]);
    order.push(left.shift());
  }
  return order;
}

// Draw the graph; highlight the route. Dashed lines are stairs.
function drawMap(svg, routeNodes) {
  const hot = new Set(routeNodes.slice(1).map((id, i) => [routeNodes[i], id].sort().join("|")));
  const onRoute = new Set(routeNodes);
  const line = (a, b, o, isHot) => `<line x1="${NODE[a].x}" y1="${NODE[a].y}" x2="${NODE[b].x}" y2="${NODE[b].y}"
    stroke="${isHot ? "#f0a500" : "#9db3ae"}" stroke-width="${isHot ? 7 : 3}" stroke-linecap="round"
    ${o && o.accessible === false ? 'stroke-dasharray="7 6"' : ""}/>`;
  let h = "";
  EDGES.forEach(([a, b, o]) => { if (!hot.has([a, b].sort().join("|"))) h += line(a, b, o, false); });
  EDGES.forEach(([a, b, o]) => { if (hot.has([a, b].sort().join("|"))) h += line(a, b, o, true); });
  EDGES.forEach(([a, b]) => {                 // distance label at the middle of each path
    h += `<text x="${(NODE[a].x + NODE[b].x) / 2}" y="${(NODE[a].y + NODE[b].y) / 2 + 4}" text-anchor="middle" font-size="11" fill="#40524f" stroke="#fff" stroke-width="4" paint-order="stroke">${edgeLength(a, b)} m</text>`;
  });
  NODES.forEach(n => {
    const stop = !n.junction;
    h += `<circle cx="${n.x}" cy="${n.y}" r="${stop ? 10 : 5}" fill="${stop ? (onRoute.has(n.id) ? "#0f3d3e" : "#fff") : "#9db3ae"}" stroke="#0f3d3e" stroke-width="2.5"/>`;
    if (stop) h += `<text x="${n.x}" y="${n.y - 16}" text-anchor="middle" font-size="13" fill="#10201f">${esc(labelOf(n.id))}</text>`;
  });
  svg.innerHTML = h;
}
