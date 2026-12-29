import { describe, expect, it } from "vitest";
import { openPage, ready, run } from "./support/page.js";

describe("footer.js", () => {
  it("writes the reader's year in the footer", async () => {
    const window = await openPage();
    run(window, "footer");
    ready(window);
    expect(window.document.querySelector("[data-year]").textContent).toBe(
      String(new Date().getFullYear()),
    );
  });
});
