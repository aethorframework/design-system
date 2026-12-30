## [Unreleased]

## [0.5.0] - 2026-12-30

### Added

- The header is a panel of one row (`header.topbar`, 3.4rem) with the brand on the left, a slot in the middle and the
  actions on the right, in place of the tall centred hero. The theme switch moves from the sidebar to the actions, now with
  the height of `.icon-btn`, the hairline-bordered button for a bell or a gear (with `.badge` for a count). Under 40rem only
  the crystal of the brand stays.
- A spotlight: `button.picker[data-spotlight]` opens `div.spotlight`, a search over a list the consumer draws. Typing
  filters, the arrows move, Enter chooses (the event `spotlight:choose`, and the page goes to `data-href` unless the
  event is cancelled) and Escape closes. Also with Ctrl+K or Cmd+K. While it is open the focus stays inside it: Tab goes
  round its controls and a focus that lands outside comes back. `spotlight.css` and `spotlight.js`.
- The chip has two lines of a fixed height: the led, an icon for the kind of node, the name and the buttons that act on it
  (`.act`, with `.act-fold` ones that fold away when the chip is narrower than 17rem), and a line (`.chip-line`) that holds
  the description or else the URL. A chip without a description is as tall as any other.
- Every chip opens its node's flyout through one button, its name (`button.chip-main`), whose `::after` covers the whole
  chip. A click anywhere on the chip, or Enter or Space on the name, opens it, and the buttons that act on the node sit
  above it, not inside it, so no control holds another one (a spec checks the reference page).
- The flyout of a node has one layout: a tile with the logo or the language icon as tall as the kind, the name and the
  version beside it, a description of two lines, a place for actions (`.fly-actions`, `.btn`), and sections (`.fly-section`)
  of copyable fields and details. While a flyout is open the focus stays inside it, as in the spotlight: Tab goes round
  its enabled controls and a focus that lands outside comes back to the close button. A spotlight opened over a flyout
  keeps the focus and the Escape.
- Icons, under `assets/components/icons/`: a drawing for each kind of node, the languages of a microservice, the
  actions on a node and the header. `Components.icons` lists them and `Components.kind_icon(kind)` gives the icon of a kind.
- Status tokens (`--status-running`, `--status-error`, `--status-warning`, `--status-stopped`, `--status-available`) for
  both themes. A lit led has the double ring, in the colour of the node's role. Running is `#02D77D` (`#12803E` on a light
  page); error and warning are the colours of the CLI. Specs check that each lit colour has 3:1 on its page.
- `--panel-radius` for the header, the sidebar and the graph frame, which had 1.4rem each on its own, and a smaller
  `--gutter`, which is the space to the edges of the page and between the three panels.

### Changed

- **Breaking, contract version 2.** `header.hero` and `hero.css` are replaced by `header.topbar` and `header.css`; the theme
  switch is no longer in `header.sidebar-head`; a chip's markup changes (`chip-top` holds `chip-kind` and `chip-actions`,
  `chip-line` replaces `chip-desc`, `chip-host` and `chip-adapter` are gone, the chip is no longer a `button` or `a` that holds its buttons, `chip-active` is gone and `data-state` says
  whether it runs); the flyout's header is `header.flyout-header.fly-head`; the adapter's logo moves from the chip to the
  flyout's tile. The led of a running chip is green (it was the colour of the node's role).
- The levitation of the crystal is gone with the hero: the brand's crystal only breathes.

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
