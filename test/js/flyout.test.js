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

  describe("a chip", () => {
    let chip;
    let flyout;

    beforeEach(() => {
      chip = window.document.querySelector(".chip-main").closest(".chip");
      flyout = window.document.getElementById(chip.querySelector(".chip-main").dataset.flyout);
    });

    it("opens its flyout when its name is clicked", () => {
      chip.querySelector(".chip-main").click();
      expect(flyout.classList.contains("open")).toBe(true);
    });

    it("gives the focus back to its name when the flyout closes", () => {
      chip.querySelector(".chip-main").click();
      keydown(window, "Escape");
      expect(window.document.activeElement).toBe(chip.querySelector(".chip-main"));
    });

    it("does not open when one of its buttons is clicked", () => {
      chip.querySelector(".chip-actions .act").click();
      expect(flyout.classList.contains("open")).toBe(false);
    });
  });

  describe("the focus of an open flyout", () => {
    let flyout;
    let controls;

    const tab = (options = {}) => {
      const press = new window.KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
        ...options,
      });
      window.document.activeElement.dispatchEvent(press);
      return press;
    };

    beforeEach(() => {
      triggers[0].click();
      flyout = flyoutOf(triggers[0]);
      controls = [...flyout.querySelectorAll("button, a[href]")].filter((el) => !el.disabled);
    });

    it("starts on the close button", () => {
      expect(window.document.activeElement).toBe(flyout.querySelector(".flyout-close"));
    });

    it("takes the Tab for itself, so the browser does not move the focus", () => {
      expect(tab().defaultPrevented).toBe(true);
    });

    it("moves to the next control with Tab", () => {
      tab();
      expect(window.document.activeElement).toBe(controls[1]);
    });

    it("goes back to the first control after the last", () => {
      controls.at(-1).focus();
      tab();
      expect(window.document.activeElement).toBe(controls[0]);
    });

    it("goes from the first control to the last with Shift+Tab", () => {
      controls[0].focus();
      tab({ shiftKey: true });
      expect(window.document.activeElement).toBe(controls.at(-1));
    });

    it("skips a control that is disabled", () => {
      const disabled = flyout.appendChild(window.document.createElement("button"));
      disabled.disabled = true;
      controls.at(-1).focus();
      tab();
      expect(window.document.activeElement).toBe(controls[0]);
    });

    it("brings the focus back when it lands outside", () => {
      window.document.querySelector(".crystal").focus();
      expect(window.document.activeElement).toBe(flyout.querySelector(".flyout-close"));
    });

    it("lets a spotlight opened over it keep the focus", () => {
      run(window, "spotlight");
      window.document.querySelector("[data-spotlight]").click();
      expect(window.document.activeElement).toBe(
        window.document.querySelector(".spotlight-field input"),
      );
    });

    it("leaves the Escape of a spotlight over it to the spotlight", () => {
      run(window, "spotlight");
      window.document.querySelector("[data-spotlight]").click();
      window.document
        .querySelector(".spotlight-field input")
        .dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      expect(flyout.classList.contains("open")).toBe(true);
    });

    it("lets the focus go once it is closed", () => {
      keydown(window, "Escape");
      window.document.querySelector(".crystal").focus();
      expect(window.document.activeElement).toBe(window.document.querySelector(".crystal"));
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
