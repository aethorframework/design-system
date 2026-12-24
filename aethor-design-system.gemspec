# frozen_string_literal: true

require_relative "lib/aethor_design/version"

Gem::Specification.new do |spec|
  spec.name = "aethor-design-system"
  spec.version = AethorDesign::VERSION
  spec.authors = ["Aethor Framework"]
  spec.email = ["dev@aethorframework.org"]

  spec.summary = "The web identity of the Aethor tools: color tokens, logo, typeface and brand stylesheet."
  spec.description = <<~DESC.tr("\n", " ").strip
    Shared design tokens and brand assets for the pages the Aethor tools generate, delivered as plain files that
    a tool copies into what it writes, with nothing loaded from another host.
  DESC
  spec.homepage = "https://aethorframework.org/"
  spec.license = "Apache-2.0"
  spec.required_ruby_version = ">= 4.0"

  spec.files = Dir["lib/**/*", "assets/**/*"] + %w[CHANGELOG.md LICENSE.txt NOTICE README.md TRADEMARKS.md]
  spec.require_paths = ["lib"]

  spec.metadata["homepage_uri"] = spec.homepage
  spec.metadata["source_code_uri"] = "https://github.com/aethorframework/design-system"
  spec.metadata["changelog_uri"] = "https://github.com/aethorframework/design-system/blob/main/CHANGELOG.md"
  spec.metadata["bug_tracker_uri"] = "https://github.com/aethorframework/design-system/issues"
  spec.metadata["rubygems_mfa_required"] = "true"
end
