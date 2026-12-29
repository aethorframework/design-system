import { beforeEach, describe, expect, it } from "vitest";
import { openPage, ready, run, wait } from "./support/page.js";

const root = (window) => window.document.documentElement;

describe("theme.js", () => {
  describe("on first paint", () => {
    it("applies the theme the browser saved", async () => {
      const window = await openPage({ theme: "light" });
      run(window, "theme");
      expect(root(window).dataset.theme).toBe("light");
    });

    it("follows a light system when nothing is saved", async () => {
      const window = await openPage({ systemTheme: "light" });
      run(window, "theme");
      expect(root(window).dataset.theme).toBe("light");
    });

    it("starts dark on a dark system when nothing is saved", async () => {
      const window = await openPage({ systemTheme: "dark" });
      run(window, "theme");
      expect(root(window).dataset.theme).toBe("dark");
    });

    it("ignores a saved value that is not a theme", async () => {
      const window = await openPage({ theme: "sepia", systemTheme: "dark" });
      run(window, "theme");
      expect(root(window).dataset.theme).toBe("dark");
    });

    it("colours the browser's chrome like the theme", async () => {
      const window = await openPage({ theme: "light" });
      run(window, "theme");
      expect(window.document.querySelector('meta[name="theme-color"]').content).toBe("#F4F5FF");
    });

    it("does not mark a switch of theme", async () => {
      const window = await openPage({ theme: "light" });
      run(window, "theme");
      ready(window);
      expect(root(window).classList.contains("theme-switching")).toBe(false);
    });
  });

  describe("the switch", () => {
    let window;
    let toggle;

    beforeEach(async () => {
      window = await openPage({ theme: "dark" });
      run(window, "theme");
      ready(window);
      toggle = window.document.querySelector("[data-theme-toggle]");
      root(window).style.setProperty("--theme-duration", "20ms");
    });

    it("is on in dark mode", () => {
      expect(toggle.getAttribute("aria-checked")).toBe("true");
    });

    it("changes the theme when it is clicked", () => {
      toggle.click();
      expect(root(window).dataset.theme).toBe("light");
    });

    it("is off in light mode", () => {
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("false");
    });

    it("keeps the choice in the browser", () => {
      toggle.click();
      expect(window.localStorage.getItem("aethor-theme")).toBe("light");
    });

    it("changes back on a second click", () => {
      toggle.click();
      toggle.click();
      expect(root(window).dataset.theme).toBe("dark");
    });

    it("marks the switch while the colours change", () => {
      toggle.click();
      expect(root(window).classList.contains("theme-switching")).toBe(true);
    });

    it("takes the mark off once the colours have changed", async () => {
      toggle.click();
      await wait(120);
      expect(root(window).classList.contains("theme-switching")).toBe(false);
    });
  });
});
