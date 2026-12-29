import { beforeEach, describe, expect, it } from "vitest";
import { openGraph } from "./support/page.js";

describe("the architecture graph, when the page gives it fresh data", () => {
  let window;
  let graph;
  let dataElement;
  let list;

  const model = () => JSON.parse(dataElement.textContent);

  // What the page does: it swaps the cards and the data, then tells the frame.
  const swap = (change = () => {}) => {
    const next = model();
    change(next);
    dataElement.textContent = JSON.stringify(next);
    const known = new Set(next.nodes.map((node) => node.id));
    [...list.children].forEach((card) => {
      if (known.has(card.dataset.node)) list.replaceChild(card.cloneNode(true), card);
      else card.remove();
    });
    graph.dispatchEvent(new window.CustomEvent("architecture:refresh"));
  };

  const card = (id) => list.querySelector(`[data-node="${id}"]`);

  const drag = (id, by) => {
    const document = window.document;
    const event = (type, x) =>
      new window.MouseEvent(type, { bubbles: true, button: 0, clientX: x, clientY: 0 });
    card(id).dispatchEvent(event("pointerdown", 0));
    document.dispatchEvent(event("pointermove", by));
    document.dispatchEvent(event("pointerup", by));
  };

  beforeEach(async () => {
    window = await openGraph();
    graph = window.document.getElementById("architecture-graph");
    dataElement = window.document.getElementById("architecture-data");
    list = graph.querySelector("ul.graph-nodes");
  });

  it("draws a link for each edge of the new data", () => {
    const before = model().edges.length;
    swap((next) => next.edges.pop());
    expect(graph.querySelectorAll(".graph-edges .edge")).toHaveLength(before - 1);
  });

  it("places the cards it was given", () => {
    swap();
    expect(card(model().nodes[0].id).style.left).not.toBe("");
  });

  it("keeps the layout the reader chose", () => {
    const other = model().layouts.at(-1).name;
    graph.querySelector(`[data-layout="${other}"]`).click();
    swap();
    expect(graph.dataset.layout).toBe(other);
  });

  it("falls back to the first layout when the new data no longer has the one chosen", () => {
    graph.querySelector(`[data-layout="${model().layouts.at(-1).name}"]`).click();
    swap((next) => next.layouts.pop());
    expect(graph.dataset.layout).toBe(model().layouts[0].name);
  });

  it("keeps the zoom the reader chose", () => {
    graph.querySelector('[data-zoom="in"]').click();
    const scene = graph.querySelector(".scene");
    const before = scene.style.transform;
    swap();
    expect(scene.style.transform).toBe(before);
  });

  it("keeps a card the reader moved by hand where it was left", () => {
    const id = model().nodes[0].id;
    drag(id, 120);
    const left = card(id).style.left;
    swap();
    expect(card(id).style.left).toBe(left);
  });

  it("puts the other cards where the layout has them", () => {
    const [moved, other] = model().nodes.map((node) => node.id);
    const left = card(other).style.left;
    drag(moved, 120);
    swap();
    expect(card(other).style.left).toBe(left);
  });

  it("lights the links of a new card when the pointer rests on it", () => {
    swap();
    card(model().nodes[0].id).dispatchEvent(new window.Event("pointerenter"));
    expect(graph.classList.contains("has-focus")).toBe(true);
  });

  it("drops the links of a card that left", () => {
    const gone = model().nodes.at(-1).id;
    const expected = model().edges.filter((edge) => edge.source !== gone && edge.target !== gone);
    swap((next) => {
      next.nodes = next.nodes.filter((node) => node.id !== gone);
      next.layouts.forEach((layout) => delete layout.nodes[gone]);
    });
    expect(graph.querySelectorAll(".graph-edges .edge")).toHaveLength(expected.length);
  });
});
