# aethor-design-system

The web identity of the Aethor tools, in one gem: the color tokens, the logo, the Exo 2 typeface and the brand
stylesheet. The Aethor tools (`aethor`, `aethorify`) copy these files into the pages they generate, so a change to a
color or to the logo happens here once. Nothing is loaded from another host.

## Install

```ruby
gem "aethor-design-system", "~> 0.1"
```

Needs Ruby 4.0 or later. The gem has no runtime dependency.

## What is in it

```text
assets/
├── css/tokens.css          the palette, the glows and the shadow, as CSS variables (--aethor-*)
├── css/brand.css           the typeface, the floating mark and the credit; imports tokens.css
├── fonts/                  Exo 2 (400 and 600, latin, WOFF2) and its licence
├── js/brand.js             builds the markup of the floating mark and the credit, for any page
└── logo/aethor-logo.svg    the crystal mark
```

The colors are named after the brand: `--aethor-aether`, `--aethor-thor`, `--aethor-void`, `--aethor-ice`, and so on.
A color that changes on a light page has a second variable, `--aethor-mint-for-light`; the glows and the shadow
have one too (`--aethor-glow-for-light`).

## The components

`assets/components/` holds the style sheets, the scripts and the icons the Aethor pages draw with (the apps portal, its
header, spotlight, sidebar, flyouts and architecture graph), and `AethorDesign::Components` lists them in the order a
page loads them. The markup is each tool's own; [`docs/components.md`](docs/components.md) is the contract between the
two.

## Use it from a Ruby tool

```ruby
require "aethor_design"

AethorDesign.files                              # => ["css/brand.css", "css/tokens.css", ...]
AethorDesign.path("logo/aethor-logo.svg")       # => "/.../assets/logo/aethor-logo.svg"
AethorDesign.copy_to("public/aethor")           # the whole tree, keeping its layout
AethorDesign.copy_to("public/aethor", only: ["css/*", "fonts/*.woff2"])

AethorDesign::Colors::VALUES["aether"]          # => "#8064F0"
AethorDesign::Colors::FOR_LIGHT["mint"]         # => "#0F8A64"
AethorDesign::Effects::VALUES["glow"]           # => "rgba(142, 119, 255, 0.28)"
```

`path` raises `AethorDesign::Assets::UnknownAsset` for a name that is not one of `files`.

## Use it from a plain page

Copy `assets/` next to the page (`AethorDesign.copy_to`) and link the stylesheet. Its font and import URLs are
relative, so the tree works from any directory or path prefix:

```html
<link rel="stylesheet" href="aethor/css/brand.css">
<img src="aethor/logo/aethor-logo.svg" alt="Aethor">
```

The stylesheet sets the dark palette. A viewer or a page that has a light mode sets the `--aethor-ui-*` colors and
reads the `-for-light` variables there.

`js/brand.js` builds the markup `brand.css` styles, so every page shows the same mark and credit; the page decides
where they go:

```html
<body data-app-name="Orders API">
  <script src="aethor/js/brand.js"></script>
  <script>
    document.querySelector("nav").prepend(AethorBrand.mark()); // the floating mark and the name
    document.querySelector("footer").append(AethorBrand.credit()); // "Powered by Aethor"
  </script>
</body>
```

The logo is `data-aethor-logo` on `<body>` when the tree is elsewhere, else `../logo/aethor-logo.svg` from the
script. The name is `data-app-name`, else `API docs`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Contributions need the CLA ([CLA.md](CLA.md)). Licensed under
Apache-2.0 ([LICENSE.txt](LICENSE.txt)); the Aethor name and logo are trademarks ([TRADEMARKS.md](TRADEMARKS.md)),
and the typeface is under the SIL Open Font License ([NOTICE](NOTICE)).
