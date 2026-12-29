# Agent context for aethor-design-system

A Ruby gem with the web identity shared by the Aethor tools: color tokens, logo, typeface and the brand
stylesheet, as plain files a tool copies into the pages it generates. This file is the index; the detail is in
`docs/`.

## Commands

```bash
bundle exec rspec
bundle exec rubocop
bundle exec reek .                # with a path: without one it reads stdin and checks nothing
gem build aethor-design-system.gemspec
bin/sandbox build                 # install the gem from this checkout in the sandbox; then `shell`
bin/generate                      # tokens.yml -> tokens.css and colors.rb (--check: report only)
npm ci && npm run check           # the tests of the scripts: ESLint, Prettier and Vitest (Node from .node-version)
bin/bump patch                    # X.Y.Z|patch|minor|major: version, changelog, lockfile
```

## What to read, and when

| Before you... | Read |
|---|---|
| Touch anything | [`docs/architecture.md`](docs/architecture.md) |
| Write or review code or specs | [`docs/agents/standards.md`](docs/agents/standards.md) |
| Do a task that comes back (release, add a color or an asset) | [`docs/agents/workflows.md`](docs/agents/workflows.md) |
| Contribute | [`CONTRIBUTING.md`](CONTRIBUTING.md) |

## Rules that decide what is a bug

- The files are a contract: the Aethor tools (`aethor`, `aethorify`) copy them into what they generate, and their
  fixtures compare it. A change to a color, the logo or a stylesheet is a breaking change for them and goes in
  `CHANGELOG.md`.
- The gem knows no tool and no viewer: no `Aethor::` constants of the command line tools, no Scalar, no Traefik.
  A viewer's skin belongs to the adapter that owns the viewer.
- Nothing is loaded from another host: no CDN, no absolute path or `http` in a stylesheet.
- A generated file (`tokens.css`, `colors.rb`) is never edited by hand: change `tokens/tokens.yml` and run
  `dev/generate.rb`.
- Public files must not name any other edition or its commands: `spec/package/forbidden_terms_spec.rb` fails on
  them.
- RuboCop and Reek stay at their strict defaults. Never relax a cop or add a suppression comment.
- Agents do not `git add`, commit or push. The gem is released (0.2.0 on RubyGems), so a change goes on a feature
  branch and in a pull request. Create the branch with `git switch --no-track -c <branch> origin/main`, so that the
  maintainer's next push does not target `main`.
