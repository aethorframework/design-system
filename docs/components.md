# Components

The style sheets and scripts under `assets/components/`, which the Aethor tools use to draw the apps portal and any page
that draws the same way. The markup is each consumer's own; this document is what binds a consumer to the files: the
classes the sheets style, the DOM the scripts read, the states the scripts set, and the schema of the graph's data.

Contract version: 2

A change to any of it (a class renamed, a data attribute, a selector a script reads, a field of the graph's data) bumps
`AethorDesign::Components::SCHEMA_VERSION` and goes in `CHANGELOG.md` as a breaking change. Two specs keep the contract
honest: `spec/aethor_design/components_spec.rb` (Ruby, against `spec/fixtures/components/reference.html`) and the tests
under `test/js/` (the scripts run in jsdom against the same page).

## What is in it

```ruby
AethorDesign::Components.styles         # the sheets, in the order a page links them, after css/tokens.css
AethorDesign::Components.head_scripts   # theme, sidebar, flyout, copy, spotlight, footer: linked in the head
AethorDesign::Components.graph_scripts  # the graph's parts, then the graph: linked at the end of the page
AethorDesign::Components.icons          # the icons (components/icons/*.svg), 16 px, in currentColor
AethorDesign::Components.kind_icon("cache") # the icon of a kind of node ("bolt"); "cube" for a kind it does not know
AethorDesign::Components.files          # all of them, in load order, then the icons
```

The paths are relative to `assets/` and a consumer copies the tree keeping its layout (`AethorDesign.copy_to`), because
`components/styles/fonts.css` reaches the fonts at `../../fonts/`. The sheets use the palette of `css/tokens.css`
(`--aethor-*`), which must be linked first.

## The page

| Where | What | Set by |
|---|---|---|
| `<html data-theme="dark\|light">` | The theme every sheet reads | `theme.js`, before the first paint |
| `<html class="theme-switching">` | The theme is changing: every layer takes the new colours over `--theme-duration` | `theme.js`, for the length of the switch |
| `<meta name="theme-color">` | The colour of the browser's chrome | `theme.js` |
| `<body class="flyout-open">` | A flyout is open | `flyout.js` |
| `#workspace.sidebar-folded` | The sidebar is folded | `sidebar.js` |

`localStorage` keys: `aethor-theme` (`light` or `dark`) and `aethor-sidebar` (`folded` or `open`).

## Fresh data for the graph

A page may change what the graph draws while it is open, which a consumer that keeps the graph up to date over a socket
does. It swaps the children of `ul.graph-nodes` (the cards) and the text of `script#architecture-data` (the nodes, the
links and the layouts, in the same schema), and tells the frame with the event `architecture:refresh` on
`div#architecture-graph`:

```js
graph.dispatchEvent(new CustomEvent("architecture:refresh"));
```

The graph reads the data and the cards again and keeps what the reader chose: the layout (when the new data still has
it, else the first), the zoom and the pan, and the cards moved by hand (a card that left is forgotten; one that arrived
is placed by the layout). The hover and the focus of the new cards light their links as the old ones did. The page keeps
to those two swaps: the frame, the scene, the zoom, the legend and the layout menu stay.

## The components

Each is the markup the sheets style and the scripts read. A consumer may add elements and classes of its own; it may not
remove or rename these.

| Component | Markup it needs | Read or styled | States set at run time |
|---|---|---|---|
| Header | `header.topbar` > `div.brand` (`a.crystal` with `span.glow` and `img.float`, and `h1.wordmark` with `span.name` and `span.sub`), `div.topbar-center` (a slot, empty or a `button.picker`) and `div.topbar-actions` (the theme switch, then the consumer's `button.icon-btn`, with an optional `span.badge`). One row of 3.4rem, a panel with the sidebar's border and radius; under 40rem only the crystal of the brand stays | `header.css` | |
| Workspace | `div#workspace.workspace` holding `aside.sidebar` and `main.portal` | `page.css`, `sidebar.css` | `sidebar-folded` |
| Theme switch | `button.theme-toggle[data-theme-toggle][role=switch]` with `svg.theme-icon.theme-sun` and `.theme-moon`, first of `div.topbar-actions` | `header.css`, `theme.js` | `aria-checked` |
| Picker and spotlight | `button.picker[data-spotlight]` (`svg`, `span.picker-name`, `kbd`) opens `div.spotlight` (`div.spotlight-field` with an `input`, `ul.spotlight-list` of `li.spotlight-item[data-value][data-href][data-search]`, `p.spotlight-empty[hidden]`, `div.spotlight-hints`) beside a `div.spotlight-backdrop`; while it is open the focus stays inside it (Tab goes round its controls, a focus that lands outside comes back to the field) | `header.css`, `spotlight.css`, `spotlight.js` | `open` on the dialog and the backdrop; `aria-selected` and `hidden` on the items; the event `spotlight:choose` with `{value, href}` |
| Sidebar | `aside.sidebar#sidebar` > `div.sidebar-panel` > `header.sidebar-head` (`h2.sidebar-title`, `button.sidebar-toggle[data-sidebar-toggle]`) and `div.sidebar-body#sidebar-body` of `section.sidebar-section` (`h3.group-title` with `span.count`, `ul.chips`) | `sidebar.css`, `sidebar.js` | `aria-expanded` |
| Chip | `li[data-role]` (the container of the chip's width) > `div.chip[data-state]` (`chip-inactive` for a node the workspace does not have) > `span.chip-top` (`span.chip-led`, `span.chip-kind` with an icon, `button.chip-name.chip-main[data-flyout]`, `span.chip-actions` with `.act` buttons or links, the secondary ones also `.act-fold`) and `span.chip-line` (the description, or the URL with `is-url`, or empty; `code` inside it for a command). The name is the one button that opens the flyout: its `::after` covers the whole chip, so a click anywhere on the chip, or Enter or Space on the name, opens it, and `.chip-actions` sits above it and is not inside it (a control never holds another control). A site chip that links or copies a command is an `a.chip` or `button.chip` with a `span.chip-name` | `chips.css`, `flyout.js` | |
| Application card | `li.card[data-node][data-role]` > `a.card-link` (`div.cap-head` with `h3.card-name` and `span.card-host`, `p.cap-description`, `svg.card-arrow`) | `card.css` | |
| Capability card | `li.cap[data-node][data-role]` with class `cap-active`, `cap-link`, `cap-copy` or `cap-detail` > `.cap-body` (`div.cap-head` with `h3.cap-name` and `h4.cap-adapter`, `p.cap-description`, `svg.cap-arrow`); a card that opens a flyout is a `button.cap-body[data-flyout]` | `capability.css`, `flyout.js` | |
| Flyout | `aside.flyout#<id>[role=dialog]` > `header.flyout-header.fly-head` (`span.fly-tile` with the logo of the adapter or the icon of the language, `p.fly-kicker`, `button.flyout-close[data-flyout-close]`, `h3.cap-name`, `p.fly-meta`), `p.cap-description` (two lines tall, truncated, whatever it holds), `div.fly-actions` (the buttons that act on the node: `.btn`, which is `disabled` or `aria-disabled` when it does nothing), then sections of `h4.fly-section` with `dl.cap-fields` of `div.cap-field` (`dt`, `dd` with `button.cap-copy[data-copy][data-copied]` holding a `code`) and `dl.fly-details`; a `div.flyout-backdrop[data-flyout-close]` beside them; while a flyout is open the focus stays inside it (Tab goes round its enabled controls, a focus that lands outside comes back to the close button) | `flyout.css`, `flyout.js`, `copy.js` | `open` on the flyout, `flyout-open` on `body`; `copied` on the field |
| Graph | `section.portal-section` > `div.graph#architecture-graph` (`div.blueprint` with `span.ruler` x4, `div.scene` with `svg.graph-edges` and `ul.graph-nodes` of the cards, the zoom and the legend) and `script#architecture-data[type="application/json"]` | `graph.css`, `blueprint.css`, `links.css`, the graph's scripts | `is-live`, `is-panning`, `is-dragging`, `has-focus`, `is-near` |
| Zoom and layout menu | `.zoom` with `[data-zoom]` buttons, `.layout-menu` with `.layout-current`, `.layout-options` and `[data-layout]` buttons (`.layout-icon`) | `toolbar.css`, `toolbar.js` | `aria-pressed` |
| Legend | `.legend` with `[data-legend-cards]` and `[data-legend-links]` | `legend.css`, `legend.js` | |
| Footer | `footer.portal-footer` with `[data-year]` | `footer.css`, `footer.js` | |

The state of a node is the `data-state` of its chip or of a `.led`: `running`, `unhealthy`, `working`, `stopped` or
`available`. The led takes its colour from the `--status-*` tokens (`tokens.css`, one set for each theme) and, when it is
lit, draws a double ring in the colour of the node's role. The panels of the page (the header, the sidebar and the graph
frame) share `--panel-radius` and the space between them and to the edges of the page is `--gutter`.

The role colours come from `data-role` (`edge`, `services`, `data`, `observability`, `platform`): any element with the
attribute takes `--role` from `tokens.css`.

## The graph's data

`script#architecture-data` holds JSON the graph's scripts read. It is produced by the consumer (aethor computes the
layouts) and its shape is part of the contract:

```json
{
  "nodes":   [{ "id": "app:core", "kind": "app|capability", "capability": null }],
  "edges":   [{ "source": "id", "target": "id", "label": "text", "kind": "traffic|uses|requires" }],
  "layouts": [{
    "name": "layered|lanes|orthogonal",
    "gap": { "x": 0, "y": 0 },
    "rise": 0.0,
    "line": "curved|straight",
    "nodes":  { "<id>": [x, y] },
    "routes": [[[x, y], [x, y]]],
    "bands":  [{ "label": "Edge", "row": 0, "role": "edge" }]
  }]
}
```

`bands` is only in a layout that has lanes. A card of the page and a node are tied by `data-node`, which equals the node's
`id`. The first layout of the list is the one the page starts with.

## Icons

`components/icons/<key>.svg` are 16 px line drawings in `currentColor`, which a consumer inlines into its markup (a chip's
`span.chip-kind`, a flyout's `span.fly-tile`, a button). `AethorDesign::Components::Icons::KEYS` lists them,
`BY_KIND` says which one a kind of node gets and `Components.kind_icon(kind)` answers it, with `cube` for a kind it does
not know. The drawing of an adapter's logo is not here: it is the consumer's.

## What a consumer owns

The ERB or whatever draws the markup, the texts and their translation, the data of the cards and the graph's layout
(the Ruby that computes `layouts`), the logos of the adapters, and the files it adds. The layer knows no tool and no
viewer: a capability's logo is the consumer's.
