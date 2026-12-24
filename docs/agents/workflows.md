# Workflows

## Release

1. `bin/bump <X.Y.Z|patch|minor|major>`, then commit what it lists in a pull request (before the first
   release, on `main`, as the maintainer decides).
2. Merge into `main`: `.github/workflows/release.yml` tags `vX.Y.Z` and publishes the gem.
   If the workflow fails after the merge (the tag is still missing), fix the cause and run it again from
   the Actions tab (`workflow_dispatch`). The usual cause is the RubyGems trusted publisher: it must name
   this repository, `release.yml` and the `release` environment. If the run failed after `rake release`
   pushed the tag but before the gem was pushed, delete the remote tag `vX.Y.Z` first: with the tag in
   place the workflow believes the version is released.
3. The first release of a gem that does not exist on RubyGems yet needs a *pending* trusted publisher, and the
   id of the RubyGems.org account as the `owner` input of `rubygems/release-gem`; remove it after the first
   release, as `aethor-cli-kit` did.
4. Bump the dependency in each tool in its own change and review its fixture diffs.

## Add a color or an asset

1. Colors: change `tokens/tokens.yml` and run `bin/generate` (`bin/generate --check` only reports). Assets: add the file under
   `assets/` and its hash to the specs that pin the files.
2. Update the specs that pin the output.
3. `bin/sandbox build`, then try a consumer against the branch (`gem "aethor-design-system", path: ...`).
4. Note the change in `CHANGELOG.md`; it is visible in every tool that copies the files.

