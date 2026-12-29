import { beforeEach, describe, expect, it, vi } from "vitest";
import { openPage, ready, run } from "./support/page.js";

describe("copy.js", () => {
  let window;
  let field;
  let writeText;
  let timers;

  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

  beforeEach(async () => {
    window = await openPage();
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "clipboard", { value: { writeText } });
    Object.defineProperty(window, "isSecureContext", { value: true });
    timers = [];
    window.setTimeout = (callback, milliseconds) => timers.push({ callback, milliseconds });
    run(window, "copy");
    ready(window);
    field = window.document.querySelector("button.cap-copy[data-copy]");
    field.click();
    await settle();
  });

  it("puts the value on the clipboard", () => {
    expect(writeText).toHaveBeenCalledWith(field.dataset.copy);
  });

  it("says that the value was copied", () => {
    expect(field.querySelector("code").textContent).toBe(field.dataset.copied);
  });

  it("marks the field as copied", () => {
    expect(field.classList.contains("copied")).toBe(true);
  });

  it("shows it for a moment", () => {
    expect(timers.map((timer) => timer.milliseconds)).toEqual([1400]);
  });

  it("shows the value again once the moment is over", () => {
    timers[0].callback();
    expect(field.querySelector("code").textContent).toBe(field.dataset.copy);
  });
});
