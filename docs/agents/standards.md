# Standards

- Ruby, strict RuboCop (Shopify) and Reek with no suppressions.
- Specs mirror `lib/aethor_design/`. `spec_helper` shuffles the order and turns on warnings.
- In an example group, order definitions as the lib file does (`let`, `subject`, `before`, then examples).
- Comments are YARD, in English. Commit messages, changelog and docs are English.
- A stylesheet loads nothing from another host: relative `url(...)` only, to files the gem ships.
- The gem knows no tool or viewer. A name of one in `lib/` is a missing adapter in the consumer.
- After a bulk move, `grep -rn 'require_relative "\."' lib` and load each file alone.
