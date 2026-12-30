import { beforeEach, describe, expect, it } from "vitest";
import { openPage, ready, run } from "./support/page.js";

describe("spotlight.js", () => {
  let window;
  let document;
  let trigger;
  let dialog;
  let field;

  const items = () => [...document.querySelectorAll(".spotlight-item")];
  const visible = () => items().filter((item) => !item.hidden);
  const selected = () => items().find((item) => item.getAttribute("aria-selected") === "true");
  const keydown = (key, options = {}) =>
    field.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, ...options }));
  const type = (text) => {
    field.value = text;
    field.dispatchEvent(new window.Event("input", { bubbles: true }));
  };

  beforeEach(async () => {
    window = await openPage();
    document = window.document;
    run(window, "spotlight");
    ready(window);
    trigger = document.querySelector("[data-spotlight]");
    dialog = document.querySelector(".spotlight");
    field = dialog.querySelector(".spotlight-field input");
  });

  describe("the button that opens it", () => {
    it("opens the spotlight when it is clicked", () => {
      trigger.click();
      expect(dialog.classList.contains("open")).toBe(true);
    });

    it("dims the page behind it", () => {
      trigger.click();
      expect(document.querySelector(".spotlight-backdrop").classList.contains("open")).toBe(true);
    });

    it("puts the focus in the search field", () => {
      trigger.click();
      expect(document.activeElement).toBe(field);
    });

    it("starts with every item shown", () => {
      trigger.click();
      expect(visible()).toHaveLength(items().length);
    });

    it("starts with the first item selected", () => {
      trigger.click();
      expect(selected()).toBe(items()[0]);
    });
  });

  describe("the Ctrl+K shortcut", () => {
    it("opens the spotlight", () => {
      document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
      expect(dialog.classList.contains("open")).toBe(true);
    });

    it("opens it with Cmd+K too", () => {
      document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "K", metaKey: true }));
      expect(dialog.classList.contains("open")).toBe(true);
    });

    it("does nothing without Ctrl or Cmd", () => {
      document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "k" }));
      expect(dialog.classList.contains("open")).toBe(false);
    });
  });

  describe("typing", () => {
    beforeEach(() => {
      trigger.click();
    });

    it("hides the items that do not match", () => {
      type("shop");
      expect(visible().map((item) => item.dataset.value)).toEqual(["shop"]);
    });

    it("matches the domain as well as the name", () => {
      type("billing.local");
      expect(visible().map((item) => item.dataset.value)).toEqual(["billing"]);
    });

    it("ignores the case", () => {
      type("SHOP");
      expect(visible()).toHaveLength(1);
    });

    it("selects the first item that matches", () => {
      type("b");
      expect(selected().dataset.value).toBe("billing");
    });

    it("says so when nothing matches", () => {
      type("zzz");
      expect(document.querySelector(".spotlight-empty").hidden).toBe(false);
    });

    it("hides that message while something matches", () => {
      type("shop");
      expect(document.querySelector(".spotlight-empty").hidden).toBe(true);
    });
  });

  describe("the arrows", () => {
    beforeEach(() => {
      trigger.click();
    });

    it("move the selection down", () => {
      keydown("ArrowDown");
      expect(selected()).toBe(items()[1]);
    });

    it("move the selection up, past the first item to the last", () => {
      keydown("ArrowUp");
      expect(selected()).toBe(items().at(-1));
    });

    it("go round to the first item after the last", () => {
      items().forEach(() => keydown("ArrowDown"));
      expect(selected()).toBe(items()[0]);
    });

    it("skip the items the search hid", () => {
      type("o");
      keydown("ArrowDown");
      expect(selected()).toBe(visible()[1]);
    });

    it("tell the field which item is selected", () => {
      keydown("ArrowDown");
      expect(field.getAttribute("aria-activedescendant")).toBe(items()[1].id);
    });

    it("follow the pointer", () => {
      items()[2].dispatchEvent(new window.MouseEvent("mousemove", { bubbles: true }));
      expect(selected()).toBe(items()[2]);
    });
  });

  describe("a choice", () => {
    let chosen;

    beforeEach(() => {
      chosen = [];
      dialog.addEventListener("spotlight:choose", (event) => {
        event.preventDefault();
        chosen.push(event.detail);
      });
      trigger.click();
    });

    it("is told with the value and the address of the item, on Enter", () => {
      keydown("ArrowDown");
      keydown("Enter");
      expect(chosen).toEqual([{ value: "shop", href: "https://console.shop.localhost/" }]);
    });

    it("is made by clicking an item", () => {
      items()[2].click();
      expect(chosen.map((choice) => choice.value)).toEqual(["billing"]);
    });

    it("closes the spotlight", () => {
      keydown("Enter");
      expect(dialog.classList.contains("open")).toBe(false);
    });

    it("is not made when nothing matches", () => {
      type("zzz");
      keydown("Enter");
      expect(chosen).toEqual([]);
    });
  });

  describe("an open spotlight", () => {
    beforeEach(() => {
      trigger.click();
    });

    it("closes with Escape", () => {
      keydown("Escape");
      expect(dialog.classList.contains("open")).toBe(false);
    });

    it("closes with its backdrop", () => {
      document.querySelector(".spotlight-backdrop").click();
      expect(dialog.classList.contains("open")).toBe(false);
    });

    it("gives the focus back to the button that opened it", () => {
      keydown("Escape");
      expect(document.activeElement).toBe(trigger);
    });

    it("ignores the arrows once closed", () => {
      keydown("Escape");
      keydown("ArrowDown");
      expect(selected()).toBe(items()[0]);
    });
  });

  describe("the focus of an open spotlight", () => {
    const tab = (target, options = {}) => {
      const press = new window.KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
        ...options,
      });
      target.dispatchEvent(press);
      return press;
    };

    beforeEach(() => {
      trigger.click();
    });

    it("does not leave with Tab", () => {
      tab(field);
      expect(document.activeElement).toBe(field);
    });

    it("takes the Tab for itself, so the browser does not move the focus", () => {
      expect(tab(field).defaultPrevented).toBe(true);
    });

    it("does not leave with Shift+Tab either", () => {
      tab(field, { shiftKey: true });
      expect(document.activeElement).toBe(field);
    });

    it("comes back when the focus lands outside", () => {
      document.querySelector(".crystal").focus();
      expect(document.activeElement).toBe(field);
    });

    it("goes round the controls it has, forward", () => {
      const button = dialog.appendChild(document.createElement("button"));
      tab(field);
      expect(document.activeElement).toBe(button);
    });

    it("goes back to the search field after its last control", () => {
      const button = dialog.appendChild(document.createElement("button"));
      button.focus();
      tab(button);
      expect(document.activeElement).toBe(field);
    });

    it("goes round them backward, from the first to the last", () => {
      const button = dialog.appendChild(document.createElement("button"));
      tab(field, { shiftKey: true });
      expect(document.activeElement).toBe(button);
    });

    it("lets the focus go once it is closed", () => {
      keydown("Escape");
      document.querySelector(".crystal").focus();
      expect(document.activeElement).toBe(document.querySelector(".crystal"));
    });
  });
});
