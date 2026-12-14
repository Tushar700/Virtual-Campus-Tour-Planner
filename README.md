# Stride — Campus Tour Planner

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20the%20Site-f0a500?style=for-the-badge&logo=githubpages&logoColor=white)](https://tushar700.github.io/Virtual-Campus-Tour-Planner/)
![Stride](https://img.shields.io/badge/Stride-Campus%20Tour%20Planner-0f3d3e?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Unity](https://img.shields.io/badge/Unity-WebGL-000000?style=for-the-badge&logo=unity&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D%20Map-049EF4?style=for-the-badge&logo=threedotjs&logoColor=white)
![Algorithm](https://img.shields.io/badge/Algorithm-Dijkstra-f0a500?style=for-the-badge)
![Hosting](https://img.shields.io/badge/Hosting-Static%20Site-2ea44f?style=for-the-badge)

> A smart campus tour planner that models the campus as a **graph** and routes visitors with **Dijkstra's algorithm**, including **step-free paths** for accessibility. Visitors pick stops, see the route on an interactive 3D map, and then walk it in a 3D Unity campus.

<p align="center">
  <a href="https://tushar700.github.io/Virtual-Campus-Tour-Planner/"><b>Open the live site</b></a> &nbsp;|&nbsp;
  <a href="https://tushar700.github.io/Virtual-Campus-Tour-Planner/planner.html">Plan a tour</a> &nbsp;|&nbsp;
  <a href="https://tushar700.github.io/Virtual-Campus-Tour-Planner/tour.html">3D campus walk</a>
</p>

<p align="center">
  <img src="docs/banner.svg" alt="Stride, campus tour planner" width="100%">
</p>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Project Architecture](#project-architecture)
- [How the Routing Engine Works](#how-the-routing-engine-works)
- [Tech Stack](#tech-stack)
- [Data Model](#data-model)
- [Module API](#module-api)
- [Setup & Installation](#setup-installation)
- [Customise for Your Campus](#customise-for-your-campus)
- [Unity Integration](#unity-integration)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Scope & Future Work](#scope-future-work)
- [Author](#author)

---

<a id="overview"></a>

## Overview

Stride solves the problem of **getting lost and wasting time** on a campus visit. A first-time visitor wants to see several places, but does not know the best order, how far apart they are, or which paths have stairs. Stride addresses this by:

1. **Algorithmically routing** visitors between stops using Dijkstra's algorithm with a binary min-heap
2. **Respecting accessibility**: a step-free mode that avoids stairs and finds the shortest accessible path instead
3. **Showing the plan visually** on a 2D map and an interactive 3D map, then letting the visitor walk the same route in a 3D Unity campus

<p align="center">
  <img src="docs/route-map.svg" alt="Step-free route from Main Gate to Library, 164 metres, avoiding the stairs" width="700">
</p>

> The map above is generated from the sample data in `js/graph.js`. The direct stairs path is 140 m, but step-free mode takes the ramp (164 m).

---

<a id="features"></a>

## Features

### Routing Engine
- Shortest paths with **Dijkstra + binary min-heap**, O((V + E) log V)
- **Step-free mode** that skips stairs, and refuses to save a plan with no accessible path
- **Shortest order** button that reorders your stops to cut total walking distance
- Distance and walking-time estimate for every tour

### Interactive 3D Map
- Built with Three.js, bundled in the project (no install, no build step)
- **Click a tower** to add or remove a stop, **hover** for details, **drag** to rotate, **scroll** to zoom
- Chosen stops grow taller, show their visit order and get a pulsing ring
- Stairs are drawn as red steps
- **Fly the route**: a chase camera follows a glowing walker along your path
- Same graph also drawn in 2D, switchable with a tab

### Tour Planning
- Pick stops in the order you want to visit them, reorder or remove with one click
- Choose a date and time, give the tour a name
- Dashboard shows your **next tour**, all saved plans and every place on campus

### 3D Campus Walk-through
- Your Unity WebGL campus, embedded in `tour.html`
- Guidance bar: "Stop 2 of 4: Library" with directions for each leg
- Optional Unity script moves the player and draws the route in the 3D scene

---

<a id="project-architecture"></a>

## Project Architecture

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                                  USER BROWSER                                  │
│                                                                                │
│ ┌────────────────────────────────────────────────────────────────────────────┐ │
│ │ FRONTEND (static hosting)                                                  │ │
│ │                                                                            │ │
│ │ index.html   planner.html   tour.html   css/site.css                       │ │
│ │                                                                            │ │
│ │ • Dashboard: next tour, saved plans, campus places                         │ │
│ │ • Planner:   pick stops, route preview, 2D / 3D map                        │ │
│ │ • 3D walk:   Unity WebGL with a stop-by-stop guidance bar                  │ │
│ └────────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────┘
                    │                                         │
                    ▼                                         ▼
 ┌────────────────────────────────────┐    ┌────────────────────────────────────┐
 │ ROUTING ENGINE (routing.js)        │    │ UNITY WEBGL BUILD                  │
 │                                    │    │                                    │
 │ • graph.js: campus nodes + edges   │    │ • Walkable 3D campus               │
 │ • Binary min-heap                  │    │ • GoToStop(id)                     │
 │ • Dijkstra shortest path           │    │ • ShowRoute(ids)                   │
 │ • Step-free mode                   │    │                                    │
 │ • Stop ordering heuristic          │    │ (Build/ + TourManager.cs)          │
 └────────────────────────────────────┘    └────────────────────────────────────┘
                    │
                    ▼
 ┌────────────────────────────────────┐    ┌────────────────────────────────────┐
 │ PLAN STORAGE (store.js)            │    │ 3D MAP (map3d.js)                  │
 │                                    │    │                                    │
 │ • localStorage                     │    │ • Three.js scene                   │
 │ • key: tourPlans                   │    │ • Click towers to pick stops       │
 └────────────────────────────────────┘    │ • Route tube + walker              │
                                           └────────────────────────────────────┘
```

### Component Breakdown

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Dashboard | HTML, CSS, JavaScript | Next tour, saved plans, campus places |
| Planner | HTML, CSS, JavaScript | Stop selection, route preview, 2D and 3D maps |
| Routing engine | JavaScript (`routing.js`) | Min-heap, Dijkstra, route planning, stop ordering |
| Campus data | JavaScript (`stops.js`, `graph.js`) | Places, nodes, edges, stairs, distances |
| 3D map | Three.js (`map3d.js`) | Interactive map with route and walker |
| Plan storage | Browser `localStorage` (`store.js`) | Saving and loading tour plans |
| 3D walk-through | Unity WebGL (`tour.html`, `TourManager.cs`) | Walkable campus with guidance |

### Project Structure

```
stride/
├── index.html          Dashboard (landing page)
├── planner.html        Planner, route preview, 2D + 3D map
├── tour.html           Unity WebGL page with the tour guidance bar
├── TourManager.cs      Optional Unity script (copy into your Unity project)
├── css/
│   └── site.css        Shared styles
├── js/
│   ├── stops.js        Tour stops: names, types, descriptions
│   ├── graph.js        Campus graph: nodes, edges, stairs, distances
│   ├── routing.js      Min-heap, Dijkstra, route planning, 2D map drawing
│   ├── map3d.js        Interactive 3D map
│   ├── store.js        Saving and loading plans (localStorage)
│   └── vendor/         Three.js and add-ons (bundled)
├── docs/               README graphics
├── Build/              Your Unity WebGL build
└── TemplateData/       Unity WebGL template files
```

---

<a id="how-the-routing-engine-works"></a>

## How the Routing Engine Works

### Step 1 — Model the Campus as a Graph
Every place someone can stand is a **node**. Every walkable path is an **edge** with a weight in metres. Stairs are edges flagged `accessible: false`.
```
Main Gate ──70 m── Courtyard ──╌╌ stairs, 70 m ╌╌── Library
                       │                              │
                    58 m (ramp)                    36 m
                       └────────── Ramp ──────────────┘
```

### Step 2 — Dijkstra with a Min-Heap
Starting from the source, the algorithm repeatedly takes the unvisited node with the **smallest known distance** and relaxes its neighbours:
```
dist[source] = 0
push source into the min-heap
while the heap is not empty:
    u = pop node with smallest distance
    if u is the destination: stop
    for each neighbour v of u:
        skip the edge if step-free is on and it is stairs
        if dist[u] + w < dist[v]:
            dist[v] = dist[u] + w ; prev[v] = u ; push v
```
The heap makes each pop and push O(log V), giving **O((V + E) log V)** overall. Dijkstra needs non-negative weights, which distances always are.

### Step 3 — Step-Free Mode
The same algorithm runs with stairs edges ignored. On the sample map:

| Route | Path | Distance |
|-------|------|----------|
| Fastest | Main Gate → Courtyard → Library (stairs) | **140 m** |
| Step-free | Main Gate → Courtyard → Ramp → Library | **164 m** |

If no step-free path exists, the planner says so instead of saving a broken plan.

### Step 4 — Multi-Stop Tours
`planRoute()` runs Dijkstra between each consecutive pair of stops and joins the legs, giving the full node path, per-leg distances and the total.

### Step 5 — Shortest Order
`optimizeOrder()` uses a **nearest-neighbour heuristic**: keep the first stop, then always go to the closest unvisited stop.
```
Algorithm Flow
    │
    ▼
Keep the first stop
    │
    ▼
Run Dijkstra from the current stop ──► distances to all remaining stops
    │
    ▼
Visit the closest one next ──► repeat until no stops are left
```
> Finding the truly best order is the Travelling Salesman Problem, which is NP-hard. Nearest-neighbour is fast and usually good, but not guaranteed optimal.

Walking time is estimated at **80 metres per minute**.

---

<a id="tech-stack"></a>

## Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| HTML5 / CSS3 | Structure and styling |
| Vanilla JavaScript (ES6) | Routing, planning, UI |
| Three.js | Interactive 3D map (bundled in `js/vendor/`) |
| SVG | 2D map and README graphics |
| Unity WebGL | 3D campus walk-through |
| `localStorage` | Saving tour plans in the browser |

### Algorithms & Data Structures
| Concept | Used for |
|---------|----------|
| Weighted undirected graph | Campus map |
| Adjacency list | Fast neighbour lookup |
| Binary min-heap (priority queue) | Dijkstra's algorithm |
| Dijkstra's algorithm | Shortest and step-free routes |
| Nearest-neighbour heuristic | Choosing a good stop order |

---

<a id="data-model"></a>

## Data Model

### Tour plan (saved in `localStorage` under `tourPlans`)
```js
{
  id: 1765700000000,        // timestamp used as unique id
  name: "Parents' visit",   // optional
  date: "2026-12-20",
  time: "10:00",
  stops: ["main-gate", "library", "comp-lab"],   // in visiting order
  accessible: true          // step-free routing on?
}
```

### Stop (`js/stops.js`)
```js
{ id: "class-101", name: "Classroom 101", type: "Classroom", desc: "Smart classroom with a projector." }
```

### Campus graph (`js/graph.js`)
```
NODES
├── id        (string, matches a stop id, or a junction id)
├── x, y      (position on the map, 0-560 by 0-380)
├── junction  (true for path intersections, not tour stops)
└── label     (name shown for junctions)

EDGES   [from, to, options]
├── accessible  (false = stairs, skipped in step-free mode)
└── w           (real distance in metres; measured from x/y if omitted)
```

---

<a id="module-api"></a>

## Module API

### Routing engine (`js/routing.js`)

| Function | Description |
|----------|-------------|
| `dijkstra(src, dst, opts)` | Distances and predecessors from `src`; stops early at `dst` |
| `shortestPath(src, dst, opts)` | `{ path, distance }` or `null` if unreachable |
| `planRoute(stopIds, opts)` | Chains legs through all stops: `{ ok, legs, nodes, total }` |
| `optimizeOrder(stopIds, opts)` | Reorders stops with the nearest-neighbour heuristic |
| `drawMap(svg, routeNodes)` | Draws the 2D map with the route highlighted |

`opts` is `{ accessibleOnly: true | false }`.

#### Example
```js
planRoute(["main-gate", "library"], { accessibleOnly: true });
// { ok: true, total: 164.4, nodes: ["main-gate", "j-court", "j-ramp", "library"], legs: [...] }
```

### Plan storage (`js/store.js`)

| Method | Description |
|--------|-------------|
| `Store.all()` / `Store.sorted()` | All plans / plans sorted by date |
| `Store.add(plan)` / `Store.remove(id)` | Save or delete a plan |
| `Store.get(id)` / `Store.next()` | One plan / the next upcoming plan |

### Unity bridge (called from the web page)

| Method | Argument | What it does |
|--------|----------|--------------|
| `GoToStop` | stop id, e.g. `class-101` | Moves the player to that stop's marker |
| `ShowRoute` | comma-separated node ids | Draws the route with a Line Renderer; empty string clears it |

---

<a id="setup-installation"></a>

## Setup & Installation

### Prerequisites
- Python 3 (only for a local web server)
- A WebGL browser (Chrome, Edge or Firefox)
- Your Unity WebGL build

No `npm install` and no build step are needed.

### 1. Get the Project
```bash
git clone https://github.com/Tushar700/Virtual-Campus-Tour-Planner.git
cd Virtual-Campus-Tour-Planner
```

### 2. Add Your Unity Build
Copy your Unity `Build/`, `TemplateData/` and `StreamingAssets/` folders next to `tour.html`.

In Unity, set **Project Settings → Player → Publishing Settings → Compression Format** to **Disabled**, rebuild, and make sure the `dataUrl`, `frameworkUrl` and `codeUrl` names in `tour.html` match the files in `Build/` (no `.br`).

### 3. Run a Local Server
```bash
python -m http.server 8000
```

### 4. Open the App
Go to `http://localhost:8000`.

> Do not double-click the HTML files. The 3D map and the Unity build both need a web server.

---

<a id="customise-for-your-campus"></a>

## Customise for Your Campus

Two files describe your campus. Routes, the 2D map, the 3D map and distances all update from them.

1. **`js/stops.js`**: the places visitors can pick. The `id` must be lowercase with no spaces and must not change once it is in use.
2. **`js/graph.js`**: how those places connect. Every stop needs a node with the same `id`. Add junction nodes for path intersections, and mark every staircase with `accessible: false`.

```js
["j-court", "library", { accessible: false, note: "Stairs" }]   // stairs
["j-court", "j-ramp",  { w: 35 }]                               // measured distance
```

The sample data is a placeholder. Replace it with your real campus map.

---

<a id="unity-integration"></a>

## Unity Integration

Without this step, `tour.html` still works as a stop-by-stop guide. With it, the 3D scene follows the tour.

1. Copy `TourManager.cs` into your Unity project's `Assets/` folder.
2. Create an empty GameObject named exactly `TourManager` and attach the script. Drag your player into **Player**, and optionally assign a **Line Renderer** to **Route Line**.
3. For every node id in `graph.js` (stops and junctions), create an empty GameObject with exactly that name, placed where that spot is in the scene.
4. Rebuild the WebGL build and copy the new `Build/` folder into the project.

---

<a id="deployment"></a>

## Deployment

Stride is a static site, so any static host works (GitHub Pages, Netlify, Vercel).

**Live site:** [https://tushar700.github.io/Virtual-Campus-Tour-Planner/](https://tushar700.github.io/Virtual-Campus-Tour-Planner/)

1. Push the project to GitHub, including `Build/` and `js/vendor/`.
2. Enable the host (for example **Settings → Pages** on GitHub).
3. Open the published URL.

> **GitHub Pages cannot send the `Content-Encoding: br` header**, so keep Unity's compression set to **Disabled** there. Netlify and Vercel can serve `.br` files if you configure headers.

---

<a id="troubleshooting"></a>

## Troubleshooting

| Problem | Likely cause and fix |
|---------|---------------------|
| Unity says "Unable to load file Build/..." | File names in `tour.html` do not match `Build/`, or the server was started in the wrong folder. Open `http://localhost:8000/Build/<file>` to check. |
| Unity hangs on the loading bar | Compression is on. Disable it in Unity and rebuild. |
| 3D map tab shows a message | The page was opened by double-clicking. Use a local server. |
| Blank planner or red console error | A stop in `stops.js` has no node with the same `id` in `graph.js`. |
| "No path from X to Y" | The places are not connected, or the only link is stairs and step-free mode is on. |
| Old behaviour after updating files | Hard refresh with Ctrl+Shift+R. |

---

<a id="scope-future-work"></a>

## Scope & Future Work

### Current Scope
- [x] Campus modelled as a weighted graph
- [x] Dijkstra with a binary min-heap
- [x] Step-free (accessible) routing
- [x] Multi-stop tours with a stop-ordering heuristic
- [x] Interactive 3D map with fly-through, plus a 2D map
- [x] Tour dashboard and saved plans
- [x] Unity 3D campus walk-through with guidance

### Future Enhancements
| Feature | Description | Priority |
|---------|-------------|----------|
| **Cloud sync** | Save plans to a database (for example Supabase) so they follow the user across devices | High |
| **AR route view** | Show the route in augmented reality for AR/VR students | High |
| **Real campus data** | Replace sample data with the surveyed campus map | High |
| **Per-place 3D shapes** | Different building shapes for labs, libraries and classrooms | Medium |
| **Tour slots and booking** | Let visitors book time slots with guides | Medium |
| **Other algorithms** | Compare with A* and Bellman-Ford | Low |

### Known Limitations
- Plans are stored in one browser on one device (no accounts yet)
- Stop ordering uses a heuristic, so it is not guaranteed optimal
- The 3D map is a schematic of the graph, not a model of the real buildings
- Walking time is an estimate at a fixed speed
- The Unity route and teleport features need a marker object for every node

---

<a id="author"></a>

## Author

| Name | Role |
|------|------|
| Tushar Ponanna CL | Developer (individual project) |

**Guide:** Sudhir Chaudhary
**Topics:** DSA II, AR/VR

---

## License

Three.js is used under the MIT licence (see `js/vendor/THREE-LICENSE.txt`). This project is built for educational purposes.

---

<p align="center">Stride, a campus tour planner</p>