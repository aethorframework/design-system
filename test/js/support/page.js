import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const reference = readFileSync(`${root}spec/fixtures/components/reference.html`, "utf8");

/**
 * Opens the reference page in a window of its own, so no test sees what another did. The page's scripts and sheets
 * are not loaded: a test runs the script it is about, with {@link run}.
 *
 * @param {{theme?: string, systemTheme?: "light" | "dark", wide?: boolean}} options what the browser holds before the
 *   page runs: a saved theme, the system's, and whether the window is wide enough (36rem) for the graph
 * @returns {Promise<Window>} the window, once the page is loaded
 */
export async function openPage({ theme, systemTheme = "dark", wide = true } = {}) {
  const dom = new JSDOM(reference, { url: "https://console.test/", runScripts: "outside-only" });
  const { window } = dom;
  window.matchMedia = (query) => ({
    matches: query.includes("min-width")
      ? wide
      : query.includes("light") && systemTheme === "light",
    addEventListener() {},
    removeEventListener() {},
  });
  if (theme) window.localStorage.setItem("aethor-theme", theme);
  if (window.document.readyState !== "complete") {
    await new Promise((resolve) => window.addEventListener("load", resolve));
  }
  return window;
}

/**
 * Runs one of the components' scripts in the window, as the page's `<script src>` would.
 *
 * @param {Window} window
 * @param {string} name the script, relative to assets/components/scripts, without `.js` (`theme`, `architecture/links`)
 */
export function run(window, name) {
  window.eval(readFileSync(`${root}assets/components/scripts/${name}.js`, "utf8"));
}

/** Tells the scripts that wait for the page that it is ready, as the browser does once it has parsed it. */
export function ready(window) {
  window.document.dispatchEvent(new window.Event("DOMContentLoaded"));
}

/** Waits for the timers of the window, in milliseconds. */
export function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

const GRAPH_SCRIPTS = [
  "architecture/links",
  "architecture/view",
  "architecture/pointer",
  "architecture/toolbar",
  "architecture/legend",
  "architecture",
];

/**
 * Opens the reference page and runs the graph's six scripts, in the order the page loads them. jsdom does not lay out,
 * so every element measures 800 by 500.
 *
 * @param {{wide?: boolean}} options whether the window is wide enough for the graph to be drawn
 * @returns {Promise<Window>}
 */
export async function openGraph({ wide = true } = {}) {
  const window = await openPage({ wide });
  const size = { left: 0, top: 0, right: 800, bottom: 500, x: 0, y: 0, width: 800, height: 500 };
  window.HTMLElement.prototype.getBoundingClientRect = () => size;
  window.requestAnimationFrame = (callback) => setTimeout(callback, 0);
  GRAPH_SCRIPTS.forEach((name) => run(window, name));
  ready(window);
  return window;
}
