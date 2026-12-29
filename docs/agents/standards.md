# Standards

- Ruby, strict RuboCop (Shopify) and Reek with no suppressions.
- Specs mirror `lib/aethor_design/`. `spec_helper` shuffles the order and turns on warnings.
- In an example group, order definitions as the lib file does (`let`, `subject`, `before`, then examples).
- Comments are YARD, in English. Commit messages, changelog and docs are English.
- A stylesheet loads nothing from another host: relative `url(...)` only, to files the gem ships.
- The gem knows no tool or viewer. A name of one in `lib/` is a missing adapter in the consumer.
- The scripts of `assets/components/` are tested in JavaScript under `test/js/`: Vitest with jsdom, ESLint with
  `@vitest/eslint-plugin` and Prettier. One behaviour per `it` (`vitest/max-expects` is 1), a title that reads as a
  sentence, a `describe` per script, a fresh window for each test (`test/js/support/page.js`), nothing shared between
  tests. The scripts stay classic browser scripts: a test runs one in the window, it does not import it.
- A change to a class, a selector or the graph's data bumps `Components::SCHEMA_VERSION` and `docs/components.md`.
- After a bulk move, `grep -rn 'require_relative "\."' lib` and load each file alone.
