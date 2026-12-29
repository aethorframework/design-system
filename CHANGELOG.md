## [Unreleased]

## [0.4.0] - 2026-12-29

### Added

- The graph can be given fresh data while a page is open: the page swaps the cards of `ul.graph-nodes` and the text of
  `script#architecture-data`, and sends `architecture:refresh` to `#architecture-graph`. The graph reads them again and
  keeps the layout the reader chose, the zoom and the pan, and the cards moved by hand. Documented in
  `docs/components.md`, tested in `test/js/graph-refresh.test.js`. It is additive: the contract version stays at 1.

## [0.3.0] - 2026-12-29

### Added

- The components of the Aethor pages, under `assets/components/`: the 17 style sheets and the 11 scripts (the theme, the
  sidebar, the flyouts, copy and the footer, and the architecture graph in six parts) that the apps portal of
  `aethor` draws with, now shared so that the tools that draw the portal take them from one place. `AethorDesign::Components`
  lists them in load order (`styles`, `head_scripts`, `graph_scripts`, `files`) and names the version of the contract
  (`SCHEMA_VERSION`).
- `docs/components.md`: the contract between the components and a page that uses them (the markup, the classes, the
  `data-*` attributes, the states the scripts set and the schema of the graph's data), with a reference page in
  `spec/fixtures/components/` and specs that check the scripts' selectors and the sheets' classes against it.
- Tests of the scripts in JavaScript (Vitest and jsdom, ESLint and Prettier, `test/js/`), one behaviour per test; they are
  development tools and ship nothing in the gem.
- A switch of theme changes every layer of the page over the same `--theme-duration` (500 ms): `theme.js` puts the class
  `theme-switching` on the root while the colours change and `motion.css` gives each themed property that duration, for
  readers who do not ask for less motion. Before, the page took 500 ms, the graph's nodes, the sidebar's chips and the
  toolbar 200 ms, and the sidebar's panel, the graph's frame, the links and the legend changed at once.

### Changed

- `components/styles/fonts.css` finds the fonts at `../../fonts/`, which is where they are in the tree of the gem; the
  copy of these files in `aethor` found them at `../fonts/`.

## [0.2.0] - 2026-12-25

### Added

- `assets/js/brand.js`: `AethorBrand.mark()` builds the floating mark (the crystal, a link to aethorframework.org) with the page's name, and `AethorBrand.credit()` the "Powered by Aethor" credit, the markup `css/brand.css` styles, for any page or viewer. The name comes from `data-app-name` on `<body>` and the logo from `data-aethor-logo`, else from the tree beside the script.

## [0.1.0] - 2026-12-24

### Added

- The design tokens in `tokens/tokens.yml`: the eleven brand colors, `mint` and `coral`, and the glow, warm glow
  and shadow, each with its value for a light page where it has one.
- `bin/generate` (and `bin/generate --check`): writes `assets/css/tokens.css` (the `--aethor-*` variables) and
  `lib/aethor_design/colors.rb` (`AethorDesign::Colors` and `AethorDesign::Effects`, each with `VALUES` and
  `FOR_LIGHT`) from the tokens. A spec fails when a generated file differs.
- The files a tool copies into its pages, under `assets/`: the logo, Exo 2 (400 and 600, latin, WOFF2) with its
  licence, `css/tokens.css` and `css/brand.css` (the typeface, the floating mark and the credit; relative URLs
  only).
- `AethorDesign.files`, `AethorDesign.path` and `AethorDesign.copy_to(directory, only: nil)`.
- The repository: CI, the release workflow, `bin/bump` and `bin/sandbox`, the CLA, the code of conduct, the
  trademark policy and the forbidden-terms gate, which also keeps the shipped files free of any tool or viewer name.
