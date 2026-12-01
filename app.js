// ---- APP: draws the picture + nodes and finds routes. (Edit data.js to change the map.) ----

// 1. Map = your picture (positions are pixels, y counts from the top)
const map = L.map("map", { crs: L.CRS.Simple, minZoom: -1, maxZoom: 3 });
const bounds = [[0, 0], [IMAGE_HEIGHT, IMAGE_WIDTH]];
L.imageOverlay(IMAGE_FILE, bounds).addTo(map);
map.fitBounds(bounds);

const graphLayer = L.layerGroup().addTo(map);  // nodes + walkways
const routeLayer = L.layerGroup().addTo(map);  // the blue route

// 2. Helpers
function pos(nodeId) {                       // node -> place on the map
  return [IMAGE_HEIGHT - nodes[nodeId].y, nodes[nodeId].x];
}
function placeOf(nodeId) { return places.find(p => p.nodeId === nodeId); }
// A building = all entrances that share the same name once "(...)" is removed
// e.g. "CAF", "CAF (middle)", "CAF (left)" -> "caf"
function buildingName(name) {
  const base = name.replace(/\s*\(.*\)\s*$/, "").trim().toLowerCase();
  return base === "main" ? "main building" : base;   // "Main (front left)" etc. belong to "Main building"
}
function entrancesOf(name) {
  const key = buildingName(name);
  return places.filter(p => buildingName(p.name) === key);
}

// 3. Search suggestions
const listedBuildings = {};
places.forEach(p => {
  const key = buildingName(p.name);
  if (listedBuildings[key]) return;          // already listed this building
  listedBuildings[key] = true;
  const option = document.createElement("option");
  option.value = p.name.replace(/\s*\(.*\)\s*$/, "").trim();
  document.getElementById("placeList").appendChild(option);
});

// 4. Draw walkways + nodes
let graphVisible = false;

function drawGraph() {
  graphLayer.clearLayers();
  if (!graphVisible) return;

  edges.forEach(e => {
    const line = L.polyline([pos(e.a), pos(e.b)], { color: "#3c00ff", weight: 3 }).addTo(graphLayer);
    line.bindTooltip(Math.round(e.meters * 10) / 10 + " m",
      SHOW_EDGE_LABELS
        ? { permanent: true, direction: "center", className: "edge-label" }
        : { sticky: true, className: "edge-label" });
  });

  for (const id in nodes) {
    if (id === "me") continue;               // user's position has its own marker
    const place = placeOf(id);
    L.marker(pos(id), {
      icon: L.divIcon({
        className: "",
        html: '<div class="' + (place ? "bldg-dot" : "node-dot") + '"></div>',
        iconSize: place ? [14, 14] : [10, 10]
      })
    }).addTo(graphLayer)
      .bindTooltip((place ? place.name : "Intersection") + " (" + id + ")<br>x=" + nodes[id].x + ", y=" + nodes[id].y);
  }
}
drawGraph();

document.getElementById("toggleGraph").addEventListener("click", ev => {
  graphVisible = !graphVisible;
  ev.target.textContent = graphVisible ? "Hide nodes" : "Show nodes";
  drawGraph();
});

// 5. Pixel readout: move the mouse to read, click to copy
function pixelText(latlng) {
  return "x=" + Math.round(latlng.lng) + ", y=" + Math.round(IMAGE_HEIGHT - latlng.lat);
}
map.on("mousemove", ev => {
  document.getElementById("coords").textContent = "Mouse: " + pixelText(ev.latlng);
});
map.on("click", ev => {
  document.getElementById("clicked").textContent = "Clicked: " + pixelText(ev.latlng) + " (copied)";
  if (navigator.clipboard) navigator.clipboard.writeText(pixelText(ev.latlng)).catch(() => {});
});

// 6. Find Route
let allRoutes = [];     // [main route, alternative 1, alternative 2, ...]
let routeIndex = 0;     // which one is on screen
let alternativesReady = false;
let lastFrom = [], lastTo = [];

// draws one route (line, summary, directions)
function showRoute(route) {
  const result = document.getElementById("result");
  const list = document.getElementById("directions");
  result.textContent = list.innerHTML = "";
  routeLayer.clearLayers();

  result.textContent = Math.round(route.meters * 10) / 10 + " m, " +
    Math.max(1, Math.round(route.minutes)) + " min walk, " +
    Math.round(route.steps) + " steps";

  const line = L.polyline(route.path.map(pos), { color: "blue", weight: 6 }).addTo(routeLayer);
  map.fitBounds(line.getBounds());

  route.path.slice(1).forEach((id, i) => {
    const place = placeOf(id);
    if (!place) return;                      // skip intersections
    const meters = Math.round(route.legs[i] * 10) / 10;
    const li = document.createElement("li");
    li.textContent = "Arrive at " + place.name + " (" + meters + " m)";
    list.appendChild(li);
  });
}

// finds other routes: block each walkway of a route one at a time and re-route
function findAlternatives(main) {
  const found = {};
  found[main.path.join(">")] = true;
  const alts = [];

  lastFrom.forEach(f => lastTo.forEach(t => {
    const base = findRoute(f.nodeId, t.nodeId);
    if (!base) return;
    for (let i = 1; i < base.path.length; i++) {
      const a = base.path[i - 1], b = base.path[i];
      const idx = edges.findIndex(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
      if (idx < 0) continue;
      const removed = edges.splice(idx, 1)[0];   // block this walkway
      const r = findRoute(f.nodeId, t.nodeId);
      edges.splice(idx, 0, removed);             // put it back
      if (r && !found[r.path.join(">")]) {
        found[r.path.join(">")] = true;
        alts.push(r);
      }
    }
  }));

  alts.sort((x, y) => x.meters - y.meters);
  return alts.slice(0, 5);
}

document.getElementById("findButton").addEventListener("click", () => {
  const message = document.getElementById("message");
  const result = document.getElementById("result");
  const list = document.getElementById("directions");
  message.textContent = result.textContent = list.innerHTML = "";
  routeLayer.clearLayers();
  allRoutes = []; routeIndex = 0; alternativesReady = false;

  const fromText = document.getElementById("fromInput").value;
  const fromIsMe = fromText.trim().toLowerCase() === "my location";
  if (fromIsMe && !nodes.me) { message.textContent = "Click \"Set my location\" and then click the map first."; return; }
  const fromEntrances = fromIsMe ? [{ name: "My location", nodeId: "me" }] : entrancesOf(fromText);
  const toEntrances = entrancesOf(document.getElementById("toInput").value);
  if (!fromEntrances.length || !toEntrances.length) { message.textContent = "Please pick two places from the list."; return; }
  if (buildingName(fromEntrances[0].name) === buildingName(toEntrances[0].name)) { message.textContent = "Pick two different places."; return; }

  // try every entrance pair and keep the shortest route
  let route = null;
  fromEntrances.forEach(f => toEntrances.forEach(t => {
    const r = findRoute(f.nodeId, t.nodeId);
    if (r && (!route || r.meters < route.meters)) route = r;
  }));
  if (!route) { message.textContent = "No route found."; return; }

  lastFrom = fromEntrances; lastTo = toEntrances;
  allRoutes = [route];
  showRoute(route);
});

// 7. Alternative route button: each click shows the next route, then goes back to the main one
document.getElementById("altButton").addEventListener("click", () => {
  const message = document.getElementById("message");
  if (!allRoutes.length) { message.textContent = "Find a route first."; return; }

  if (!alternativesReady) {
    allRoutes = allRoutes.concat(findAlternatives(allRoutes[0]));
    alternativesReady = true;
  }
  if (allRoutes.length === 1) { message.textContent = "No alternative route found."; return; }

  routeIndex = (routeIndex + 1) % allRoutes.length;
  showRoute(allRoutes[routeIndex]);
  message.textContent = routeIndex === 0
    ? "Main (shortest) route"
    : "Alternative route " + routeIndex + " of " + (allRoutes.length - 1);
});

// 8. My location: click the map to set where you are
const userLayer = L.layerGroup().addTo(map);
let settingLocation = false;

function nearestIntersection(x, y) {
  let best = null, bestDist = Infinity;
  for (const id in nodes) {
    if (id === "me" || id[0] === "b") continue;
    const d = Math.hypot(nodes[id].x - x, nodes[id].y - y);
    if (d < bestDist) { bestDist = d; best = id; }
  }
  return best;
}

function setUserPosition(x, y) {
  for (let i = edges.length - 1; i >= 0; i--) {
    if (edges[i].a === "me" || edges[i].b === "me") edges.splice(i, 1);
  }
  nodes.me = { x, y };
  addEdge("me", nearestIntersection(x, y));

  userLayer.clearLayers();
  L.circleMarker(pos("me"), { radius: 8, color: "white", weight: 2, fillColor: "red", fillOpacity: 1 })
    .addTo(userLayer).bindTooltip("You are here");
  document.getElementById("fromInput").value = "My location";
  drawGraph();
}

document.getElementById("locButton").addEventListener("click", () => {
  settingLocation = true;
  map.getContainer().style.cursor = "crosshair";
  document.getElementById("message").textContent = "Click the map where you are now.";
});

map.on("click", ev => {
  if (!settingLocation) return;
  settingLocation = false;
  map.getContainer().style.cursor = "";
  setUserPosition(Math.round(ev.latlng.lng), Math.round(IMAGE_HEIGHT - ev.latlng.lat));
  document.getElementById("message").textContent = "Your position is set. Choose a destination in To and press Find Route.";
});
