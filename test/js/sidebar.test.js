import { beforeEach, describe, expect, it } from "vitest";
import { openPage, ready, run } from "./support/page.js";

describe("sidebar.js", () => {
  let window;

  beforeEach(async () => {
    window = await openPage();
  });

  describe("the fold button", () => {
    let toggle;

    beforeEach(() => {
      run(window, "sidebar");
      ready(window);
      toggle = window.document.querySelector("[data-sidebar-toggle]");
    });

    it("starts unfolded", () => {
      expect(window.document.getElementById("workspace").classList.contains("sidebar-folded")).toBe(
        false,
      );
    });

    it("folds the sidebar when it is clicked", () => {
      toggle.click();
      expect(window.document.getElementById("workspace").classList.contains("sidebar-folded")).toBe(
        true,
      );
    });

    it("says it is collapsed once folded", () => {
      toggle.click();
      expect(toggle.getAttribute("aria-expanded")).toBe("false");
    });

    it("unfolds on a second click", () => {
      toggle.click();
      toggle.click();
      expect(window.document.getElementById("workspace").classList.contains("sidebar-folded")).toBe(
        false,
      );
    });

    it("keeps the fold in the browser", () => {
      toggle.click();
      expect(window.localStorage.getItem("aethor-sidebar")).toBe("folded");
    });
  });

  describe("a sidebar the browser saved as folded", () => {
    it("starts folded", () => {
      window.localStorage.setItem("aethor-sidebar", "folded");
      run(window, "sidebar");
      ready(window);
      expect(window.document.getElementById("workspace").classList.contains("sidebar-folded")).toBe(
        true,
      );
    });
  });

  describe("the logo of an adapter", () => {
    let adapter;

    beforeEach(() => {
      run(window, "sidebar");
      ready(window);
      adapter = window.document.querySelector(".chip-adapter");
    });

    it("slides its name out when it is clicked", () => {
      adapter.click();
      expect(adapter.classList.contains("is-named")).toBe(true);
    });

    it("slides its name back on a second click", () => {
      adapter.click();
      adapter.click();
      expect(adapter.classList.contains("is-named")).toBe(false);
    });

    it("stops ringing once it is answered", () => {
      adapter.click();
      expect(adapter.classList.contains("is-answered")).toBe(true);
    });

    it("does not follow the chip's own click", () => {
      const click = new window.MouseEvent("click", { bubbles: true, cancelable: true });
      adapter.dispatchEvent(click);
      expect(click.defaultPrevented).toBe(true);
    });
  });
});
