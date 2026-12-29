# Components

The style sheets and scripts under `assets/components/`, which the Aethor tools use to draw the apps portal and any page
that draws the same way. The markup is each consumer's own; this document is what binds a consumer to the files: the
classes the sheets style, the DOM the scripts read, the states the scripts set, and the schema of the graph's data.

Contract version: 1

A change to any of it (a class renamed, a data attribute, a selector a script reads, a field of the graph's data) bumps
`AethorDesign::Components::SCHEMA_VERSION` and goes in `CHANGELOG.md` as a breaking change. Two specs keep the contract
honest: `spec/aethor_design/components_spec.rb` (Ruby, against `spec/fixtures/components/reference.html`) and the tests
under `test/js/` (the scripts run in jsdom against the same page).

## What is in it

```ruby
AethorDesign::Components.styles         # the sheets, in the order a page links them, after css/tokens.css
AethorDesign::Components.head_scripts   # theme, sidebar, flyout, copy, footer: linked in the head
AethorDesign::Components.graph_scripts  # the graph's parts, then the graph: linked at the end of the page
AethorDesign::Components.files          # all of them, in load order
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
| Hero | `header.hero` with `a.crystal` (`span.glow`, `img.float`) and `h1.wordmark` (`span.name`, `span.sub`) | `hero.css` | |
| Workspace | `div#workspace.workspace` holding `aside.sidebar` and `main.portal` | `page.css`, `sidebar.css` | `sidebar-folded` |
| Theme switch | `button.theme-toggle[data-theme-toggle][role=switch]` with `svg.theme-icon.theme-sun` and `.theme-moon` | `sidebar.css`, `theme.js` | `aria-checked` |
| Sidebar | `aside.sidebar#sidebar` > `div.sidebar-panel` > `header.sidebar-head` (`h2.sidebar-title`, the switch, `button.sidebar-toggle[data-sidebar-toggle]`) and `div.sidebar-body#sidebar-body` of `section.sidebar-section` (`h3.group-title` with `span.count`, `ul.chips`) | `sidebar.css`, `sidebar.js` | `aria-expanded` |
| Chip | `li[data-role]` > `a.chip`, `button.chip` or `div.chip` (`chip-active` or `chip-inactive`) > `span.chip-top` (`span.chip-led`, `span.chip-name`, `span.chip-host` or `span.chip-adapter` with `span.chip-adapter-name`) and `span.chip-desc` | `chips.css`, `sidebar.js` | `is-named`, `is-answered` on `.chip-adapter` |
| Application card | `li.card[data-node][data-role]` > `a.card-link` (`div.cap-head` with `h3.card-name` and `span.card-host`, `p.cap-description`, `svg.card-arrow`) | `card.css` | |
| Capability card | `li.cap[data-node][data-role]` with class `cap-active`, `cap-link`, `cap-copy` or `cap-detail` > `.cap-body` (`div.cap-head` with `h3.cap-name` and `h4.cap-adapter`, `p.cap-description`, `svg.cap-arrow`); a card that opens a flyout is a `button.cap-body[data-flyout]` | `capability.css`, `flyout.js` | |
| Flyout | `aside.flyout#<id>[role=dialog]` > `header.flyout-header` (`h3.cap-name`, `h4.cap-adapter`, `button.flyout-close[data-flyout-close]`), `p.cap-description`, `dl.cap-fields` of `div.cap-field` (`dt`, `dd` with `button.cap-copy[data-copy][data-copied]` holding a `code`); a `div.flyout-backdrop[data-flyout-close]` beside them | `flyout.css`, `flyout.js`, `copy.js` | `open` on the flyout, `flyout-open` on `body`; `copied` on the field |
| Graph | `section.portal-section` > `div.graph#architecture-graph` (`div.blueprint` with `span.ruler` x4, `div.scene` with `svg.graph-edges` and `ul.graph-nodes` of the cards, the zoom and the legend) and `script#architecture-data[type="application/json"]` | `graph.css`, `blueprint.css`, `links.css`, the graph's scripts | `is-live`, `is-panning`, `is-dragging`, `has-focus`, `is-near` |
| Zoom and layout menu | `.zoom` with `[data-zoom]` buttons, `.layout-menu` with `.layout-current`, `.layout-options` and `[data-layout]` buttons (`.layout-icon`) | `toolbar.css`, `toolbar.js` | `aria-pressed` |
| Legend | `.legend` with `[data-legend-cards]` and `[data-legend-links]` | `legend.css`, `legend.js` | |
| Footer | `footer.portal-footer` with `[data-year]` | `footer.css`, `footer.js` | |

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

## What a consumer owns

The ERB or whatever draws the markup, the texts and their translation, the data of the cards and the graph's layout
(the Ruby that computes `layouts`), the logos of the adapters, and the files it adds. The layer knows no tool and no
viewer: a capability's logo is the consumer's.
