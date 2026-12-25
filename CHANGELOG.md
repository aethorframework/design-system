## [Unreleased]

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
