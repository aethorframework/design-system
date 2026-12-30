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
});
