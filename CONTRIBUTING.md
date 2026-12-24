# Contributing to aethor-design-system

```bash
bundle install
bundle exec rspec
bundle exec rubocop
bundle exec reek .               # with a path: without one it reads stdin and checks nothing
bin/generate --check              # the generated files are what tokens/tokens.yml gives
```

RSpec, RuboCop and Reek pass with zero failures and offenses before a change is done. RuboCop and Reek
stay at their strict defaults: fix the code or the spec, never relax a cop or add a suppression comment.

## Trying a change

`bin/sandbox` builds the gem from your checkout and installs it in a sandbox apart from the gems of your machine:

```bash
bin/sandbox build [--reset]   # build and install (--reset removes the installed gems first)
bin/sandbox shell             # a shell where `require "aethor_design"` finds the sandbox install
bin/sandbox pwd | env | reset | clean
```

The sandbox is `${XDG_CACHE_HOME:-~/.cache}/aethor-design-system/sandbox`; set `AETHOR_DESIGN_SANDBOX` to move it.
`aethor`, `aethorify` and `aethor-cli-kit` have the same commands.

Specs mirror `lib/aethor_design/` under `spec/aethor_design/`.

## Contributor License Agreement

Contributors accept [CLA.md](CLA.md) by commenting `I have read the CLA and I agree to it` on their pull
request. Contributions on behalf of a company need a corporate agreement: write to
<dev@aethorframework.org> first.

## Releasing

Run `bin/bump <X.Y.Z|patch|minor|major>`: it changes `AethorDesign::VERSION`, folds `[Unreleased]` in
`CHANGELOG.md` into a dated section and syncs `Gemfile.lock`. Commit those files in a pull request. Merging it
into `main` runs the **Release** workflow, which tags `vX.Y.Z` and publishes the gem to RubyGems.org with
trusted publishing. A published version cannot be reused, only yanked.

## Security

Do not open a public issue for a vulnerability. Write to <dev@aethorframework.org>.
