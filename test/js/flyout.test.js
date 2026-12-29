import { beforeEach, describe, expect, it } from "vitest";
import { openPage, ready, run } from "./support/page.js";

const keydown = (window, key) =>
  window.document.dispatchEvent(new window.KeyboardEvent("keydown", { key }));

// A second flyout and the card that opens it, copied from the first, since the reference page has one.
function addFlyout(window, id) {
  const document = window.document;
  const first = document.querySelector(".flyout");
  const copy = first.cloneNode(true);
  copy.id = id;
  document.body.append(copy);
  const trigger = document.createElement("button");
  trigger.dataset.flyout = id;
  document.body.append(trigger);
  return trigger;
}

describe("flyout.js", () => {
  let window;
  let triggers;

  const flyoutOf = (trigger) => window.document.getElementById(trigger.dataset.flyout);

  beforeEach(async () => {
    window = await openPage();
    run(window, "flyout");
    ready(window);
    const all = [...window.document.querySelectorAll("[data-flyout]")];
    // One trigger for each distinct flyout: a chip and its card open the same one.
    triggers = all.filter(
      (trigger, index) =>
        all.findIndex((other) => other.dataset.flyout === trigger.dataset.flyout) === index,
    );
  });

  describe("a card that opens a flyout", () => {
    it("opens its flyout when it is clicked", () => {
      triggers[0].click();
      expect(flyoutOf(triggers[0]).classList.contains("open")).toBe(true);
    });

    it("tells the page that a flyout is open", () => {
      triggers[0].click();
      expect(window.document.body.classList.contains("flyout-open")).toBe(true);
    });

    it("moves the focus to the close button", () => {
      triggers[0].click();
      expect(window.document.activeElement).toBe(
        flyoutOf(triggers[0]).querySelector(".flyout-close"),
      );
    });

    it("replaces the flyout that was open", () => {
      const other = addFlyout(window, "flyout-other");
      triggers[0].click();
      other.click();
      expect(flyoutOf(triggers[0]).classList.contains("open")).toBe(false);
    });
  });

  describe("an open flyout", () => {
    beforeEach(() => {
      triggers[0].click();
    });

    it("closes with its close button", () => {
      flyoutOf(triggers[0]).querySelector(".flyout-close").click();
      expect(flyoutOf(triggers[0]).classList.contains("open")).toBe(false);
    });

    it("closes with the backdrop", () => {
      window.document.querySelector(".flyout-backdrop").click();
      expect(flyoutOf(triggers[0]).classList.contains("open")).toBe(false);
    });

    it("closes with Escape", () => {
      keydown(window, "Escape");
      expect(flyoutOf(triggers[0]).classList.contains("open")).toBe(false);
    });

    it("tells the page that no flyout is open once it closes", () => {
      keydown(window, "Escape");
      expect(window.document.body.classList.contains("flyout-open")).toBe(false);
    });

    it("gives the focus back to the card that opened it", () => {
      keydown(window, "Escape");
      expect(window.document.activeElement).toBe(triggers[0]);
    });

    it("stays open for any other key", () => {
      keydown(window, "a");
      expect(flyoutOf(triggers[0]).classList.contains("open")).toBe(true);
    });
  });

  describe("a card whose flyout is not on the page", () => {
    it("opens nothing", () => {
      const stray = window.document.createElement("button");
      stray.dataset.flyout = "missing";
      window.document.body.append(stray);
      stray.click();
      expect(window.document.body.classList.contains("flyout-open")).toBe(false);
    });
  });
});
