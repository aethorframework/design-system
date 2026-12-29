import { beforeEach, describe, expect, it } from "vitest";
import { openGraph } from "./support/page.js";

const keydown = (window, key) =>
  window.document.dispatchEvent(new window.KeyboardEvent("keydown", { key }));

describe("the architecture graph", () => {
  let window;
  let graph;
  let data;

  beforeEach(async () => {
    window = await openGraph();
    graph = window.document.getElementById("architecture-graph");
    data = JSON.parse(window.document.getElementById("architecture-data").textContent);
  });

  describe("on a wide window", () => {
    it("is drawn", () => {
      expect(graph.classList.contains("is-live")).toBe(true);
    });

    it("places a card for each node of its data", () => {
      const placed = [...graph.querySelectorAll("ul.graph-nodes > li[style]")];
      expect(placed).toHaveLength(data.nodes.length);
    });

    it("draws a link for each edge of its data", () => {
      expect(graph.querySelectorAll(".graph-edges .edge")).toHaveLength(data.edges.length);
    });

    it("starts with the first layout of its data", () => {
      expect(graph.dataset.layout).toBe(data.layouts[0].name);
    });
  });

  describe("on a narrow window", () => {
    it("stays a plain list of cards", async () => {
      const narrow = await openGraph({ wide: false });
      const plain = narrow.document.getElementById("architecture-graph");
      expect(plain.classList.contains("is-live")).toBe(false);
    });
  });

  describe("the layout menu", () => {
    let button;
    let options;

    const choose = (name) => graph.querySelector(`[data-layout="${name}"]`).click();

    beforeEach(() => {
      button = graph.querySelector("[data-layout-menu]");
      options = graph.querySelector(".layout-options");
    });

    it("opens when its button is clicked", () => {
      button.click();
      expect(options.hidden).toBe(false);
    });

    it("says it is expanded once open", () => {
      button.click();
      expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    it("closes with Escape", () => {
      button.click();
      keydown(window, "Escape");
      expect(options.hidden).toBe(true);
    });

    it("closes when a click lands outside it", () => {
      button.click();
      window.document.body.click();
      expect(options.hidden).toBe(true);
    });

    it("lays the graph out as the layout that is chosen", () => {
      choose("lanes");
      expect(graph.dataset.layout).toBe("lanes");
    });

    it("shows the chosen layout as checked", () => {
      choose("lanes");
      expect(graph.querySelector('[data-layout="lanes"]').getAttribute("aria-checked")).toBe(
        "true",
      );
    });

    it("shows the layout it left as unchecked", () => {
      choose("lanes");
      expect(graph.querySelector('[data-layout="layered"]').getAttribute("aria-checked")).toBe(
        "false",
      );
    });

    it("closes once a layout is chosen", () => {
      button.click();
      choose("orthogonal");
      expect(options.hidden).toBe(true);
    });
  });

  describe("the buttons of the frame", () => {
    const press = (name) => graph.querySelector(`[data-zoom="${name}"]`).click();

    it("hide the legend", () => {
      press("legend");
      expect(graph.classList.contains("legend-hidden")).toBe(true);
    });

    it("show the legend again on a second press", () => {
      press("legend");
      press("legend");
      expect(graph.classList.contains("legend-hidden")).toBe(false);
    });

    it("hide the blueprint", () => {
      press("blueprint");
      expect(graph.classList.contains("blueprint-hidden")).toBe(true);
    });

    it("show the legend button as not pressed once the legend is hidden", () => {
      press("legend");
      expect(graph.querySelector('[data-zoom="legend"]').getAttribute("aria-pressed")).toBe(
        "false",
      );
    });
  });

  describe("the legend", () => {
    let entry;

    const fire = (type) => entry.dispatchEvent(new window.Event(type));

    beforeEach(() => {
      entry = graph.querySelector("[data-legend-cards]");
    });

    it("lights what an entry stands for while the pointer rests on it", () => {
      fire("pointerenter");
      expect(graph.classList.contains("has-focus")).toBe(true);
    });

    it("lights it no more once the pointer leaves", () => {
      fire("pointerenter");
      fire("pointerleave");
      expect(graph.classList.contains("has-focus")).toBe(false);
    });
  });
});
