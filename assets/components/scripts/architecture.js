// Aethor apps portal: draws the microservice and capability cards as an interactive architecture graph.
//
// The page data holds the graph laid out with every layout preset (`layouts`, computed when the portal
// is rendered, see portal_layouts.rb): each with its name, a place for every card, the places each link
// passes, the bands behind its rows if it has any, and how to draw them (the gaps between cards, the
// height of a row, curved or straight lines).
// The graph starts with the first preset; the layout menu of the toolbar lists them all, and a button
// puts every card back where the current preset has it. Nothing here knows a preset by name: a new one
// only needs its layout in Ruby. From there the cards are the reader's to move: a card moved by hand goes
// where it is dropped and its links go straight to the cards they join.
//
// The graph fills the frame the page gives it and fits itself again when the frame changes size. The
// cards stay plain HTML (same markup, styling and behaviour) and the links between them are drawn as SVG.
//
// This file holds the graph `g` (its cards, their places and the view) and puts the cards in place; the
// parts in architecture/ load before it and each adds what it does to `g`:
//   links.js    the links and bands, as SVG
//   view.js     zoom and fit
//   pointer.js  hover, drag a card, pan the scene
//   toolbar.js  the buttons and the layout menu
//   legend.js   what an entry of the legend stands for, lit in the graph
//
// A page may swap what the graph draws while it is open (the children of `ul.graph-nodes` and the text of
// `script#architecture-data`) and say so with the event `architecture:refresh` on the frame: the graph reads the data
// and the cards again and keeps what the reader chose (the layout, the zoom and pan, and the cards moved by hand).
(function (parts) {
  const graph = document.getElementById("architecture-graph");
  const data = document.getElementById("architecture-data");
  if (!graph || !data) return;

  const FALLBACK = {name: "", gap: {x: 48, y: 88}, rise: 1, line: "curved", nodes: {}, routes: []};
  const model = JSON.parse(data.textContent);
  function layoutsOf(source) { return source.layouts && source.layouts.length ? source.layouts : [FALLBACK]; }

  const layouts = layoutsOf(model);
  let start = layouts[0].nodes;
  const list = graph.querySelector(".graph-nodes");
  const wide = window.matchMedia("(min-width: 36rem)");

  const cards = {};
  function collect() {
    Object.keys(cards).forEach(function (id) { delete cards[id]; });
    list.querySelectorAll("[data-node]").forEach(function (card) { cards[card.dataset.node] = card; });
  }
  collect();

  function nodesOf(source) { return source.nodes.filter(function (node) { return cards[node.id] && start[node.id]; }); }

  // Each link keeps the path the layout gave it; the paths of a layout are listed in the order of the links.
  function edgesOf(source) {
    return source.edges
      .map(function (edge, index) { return Object.assign({index: index}, edge); })
      .filter(function (edge) { return start[edge.source] && start[edge.target]; });
  }

  const g = {
    graph: graph,
    scene: graph.querySelector(".scene"),
    svg: graph.querySelector(".graph-edges"),
    layouts: layouts,
    current: layouts[0],
    cards: cards,
    nodes: nodesOf(model),
    edges: edgesOf(model),
    unit: {x: 0, y: 0},         // in pixels: one card width and its gap, one row and its gap
    half: {w: 0, h: 0},         // half the size of a card
    centre: {},                 // id -> {x, y}: where the middle of each card is
    moved: {},                  // id -> true once the reader moved the card
    view: {k: 1, x: 0, y: 0},
    live: false,
    touched: false,             // the user zoomed, panned or moved a card, so a resize keeps the view
    swallow: false,             // the next click ends a drag and must not follow a link
  };

  // A place of the layout, in pixels.
  g.vertex = function (pair) { return {x: pair[0] * g.unit.x, y: pair[1] * g.unit.y}; };

  // Puts every card where the current preset has it.
  function layout() {
    const sample = cards[g.nodes[0].id];
    g.half.w = sample.offsetWidth / 2;
    g.half.h = sample.offsetHeight / 2;
    g.unit.x = sample.offsetWidth + g.current.gap.x;
    g.unit.y = (sample.offsetHeight + g.current.gap.y) * g.current.rise;
    Object.keys(g.moved).forEach(function (id) { delete g.moved[id]; });
    g.nodes.forEach(function (node) { g.centre[node.id] = g.vertex(g.current.nodes[node.id]); });
  }

  g.position = function () {
    g.nodes.forEach(function (node) {
      cards[node.id].style.left = (g.centre[node.id].x - g.half.w) + "px";
      cards[node.id].style.top = (g.centre[node.id].y - g.half.h) + "px";
    });
  };

  // Lays the graph out afresh and fits it to the frame.
  function redraw() {
    layout();
    g.position();
    g.draw();
    g.fit();
  }

  // Puts every card back where the current preset has it, and fits the graph to the frame.
  g.restore = function () { if (g.live) redraw(); };

  ["links", "view", "pointer", "toolbar", "legend"].forEach(function (part) { Object.assign(g, parts[part](g)); });

  // ---- Fresh data ------------------------------------------------------------------------------------

  // Reads the data and the cards again. The preset the reader chose stays when the new data has it, the cards moved by
  // hand stay where they were left, and the zoom and the pan are not touched.
  function refresh() {
    const fresh = JSON.parse(data.textContent);
    const moved = Object.assign({}, g.moved);
    const centres = Object.assign({}, g.centre);
    const name = g.current.name;
    collect();
    g.layouts = layoutsOf(fresh);
    start = g.layouts[0].nodes;
    g.current = g.layouts.find(function (preset) { return preset.name === name; }) || g.layouts[0];
    g.nodes = nodesOf(fresh);
    g.edges = edgesOf(fresh);
    g.nodes.forEach(g.bind);
    g.mark();
    if (!g.live || !g.nodes.length) { sync(); return; }
    layout();
    Object.keys(moved).forEach(function (id) {
      if (!g.centre[id] || !centres[id]) return;
      g.centre[id] = centres[id];
      g.moved[id] = true;
    });
    g.position();
    g.draw();
  }

  graph.addEventListener("architecture:refresh", refresh);

  // ---- Live or plain: the graph is drawn on wide screens, and is a plain list of cards on narrow ones --

  function enable() {
    graph.classList.add("is-live");
    graph.tabIndex = 0;
    g.live = true;
    redraw();
  }

  function disable() {
    graph.classList.remove("is-live", "has-focus", "is-panning");
    graph.removeAttribute("tabindex");
    g.live = false;
    g.scene.style.transform = "";
    g.svg.replaceChildren();
    Object.keys(cards).forEach(function (id) {
      cards[id].style.left = "";
      cards[id].style.top = "";
    });
  }

  function sync() {
    if (wide.matches && !g.live && g.nodes.length) enable();
    else if (!wide.matches && g.live) disable();
    else if (g.live && !g.touched) g.fit();
  }

  // ---- Resize ----------------------------------------------------------------------------------------

  // When the frame changes size (the window, or the sidebar shown or folded), the graph fits it again;
  // if the reader has zoomed or panned, the view keeps its centre where it was instead.
  const frameSize = {w: graph.clientWidth, h: graph.clientHeight};

  function resized() {
    const w = graph.clientWidth;
    const h = graph.clientHeight;
    if (g.live && g.touched) {
      g.view.x += (w - frameSize.w) / 2;
      g.view.y += (h - frameSize.h) / 2;
      g.apply();
    }
    frameSize.w = w;
    frameSize.h = h;
    sync();
  }

  let frame = null;
  function soon() {
    if (frame) return;
    frame = requestAnimationFrame(function () { frame = null; resized(); });
  }

  window.addEventListener("resize", soon);
  if (window.ResizeObserver) new ResizeObserver(soon).observe(graph);
  // The sidebar folds with a transition; once it ends the frame has its last size.
  document.addEventListener("transitionend", function (event) {
    if (event.target.classList && event.target.classList.contains("sidebar")) soon();
  });
  wide.addEventListener("change", sync);
  g.mark();
  sync();
})(window.AethorGraph || {});
