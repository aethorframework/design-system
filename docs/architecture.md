# Architecture

```text
tokens/tokens.yml              the one place a color is written by hand
assets/                        what a tool copies into its pages
├── css/tokens.css             generated from the tokens (--aethor-* variables)
├── css/brand.css              hand-written: typeface, floating mark, credit; imports tokens.css
├── fonts/                     Exo 2 400 and 600 (latin, WOFF2) and OFL-Exo2.txt
├── js/brand.js                hand-written: AethorBrand.mark() and .credit(), the markup brand.css styles
└── logo/aethor-logo.svg
lib/aethor_design.rb           the API: files, path, copy_to (delegated to Assets)
lib/aethor_design/
├── assets.rb                  Assets: finds, resolves and copies the files of assets/
├── colors.rb                  generated: Colors and Effects, each with VALUES and FOR_LIGHT
└── version.rb                 AethorDesign::VERSION
dev/                           maintainer tools, not in the gem: bump, generate, sandbox
```

## Tokens and generation

`bin/generate` reads `tokens/tokens.yml` (colors as `#RRGGBB`, effects as `rgba(...)`, each with an optional
`light` value) and writes `assets/css/tokens.css` and `lib/aethor_design/colors.rb`, each with a header that says
it is generated. `bin/generate --check` writes nothing and exits 1 when a file differs; a spec runs the same check,
so editing a token without generating fails the suite. A bad value or an unknown key fails with a message that
names the token.

The Ruby side is a table per module (`VALUES`, `FOR_LIGHT`) and not a constant per color, which keeps the
generated file inside the Reek limit on constants.

## The files and the API

`Assets` knows one directory (`assets/` by default). `files` lists what is under it, `path` resolves a name that is
one of those files (anything else raises), and `copy_to` copies the tree or the files that match glob patterns,
keeping the layout. The module `AethorDesign` delegates to one `Assets`. Nothing is read from the network and
nothing is written outside the directory given to `copy_to`.

The stylesheets use relative URLs only (`@import "tokens.css"`, `url("../fonts/...")`), so the copied tree works
from any path prefix. Specs fail on a URL that is absolute, points to another host or is not in the tree.

## Neutral by design

The gem knows no tool and no viewer: no `Aethor::` constants of the command line tools, no Scalar, no reverse
proxy. A viewer's skin (what maps the palette onto its own variables) stays with the adapter that owns the viewer.
A spec scans the package for those names.
