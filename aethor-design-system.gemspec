# frozen_string_literal: true

require_relative "lib/aethor_design/version"

Gem::Specification.new do |spec|
  spec.name = "aethor-design-system"
  spec.version = AethorDesign::VERSION
  spec.authors = ["Aethor Framework"]
  spec.email = ["dev@aethorframework.org"]

  spec.summary = "Web identity of the Aethor tools."
  spec.description = <<~DESC.tr("\n", " ").strip
    Color tokens, logo, typeface, brand stylesheet and script, and the style sheets and scripts of the components
    of the Aethor pages, as files the Aethor tools copy into their pages.
  DESC
  spec.homepage = "https://aethorframework.org/"
  spec.license = "Apache-2.0"
  spec.required_ruby_version = ">= 4.0"

  # What ships: the code, the assets, and the documents Apache-2.0 asks to distribute.
  spec.files = Dir["lib/**/*", "assets/**/*"] + %w[CHANGELOG.md LICENSE.txt NOTICE README.md TRADEMARKS.md]
  spec.require_paths = ["lib"]

  spec.metadata["homepage_uri"] = spec.homepage
  spec.metadata["source_code_uri"] = "https://github.com/aethorframework/design-system"
  spec.metadata["changelog_uri"] = "https://github.com/aethorframework/design-system/blob/main/CHANGELOG.md"
  spec.metadata["bug_tracker_uri"] = "https://github.com/aethorframework/design-system/issues"
  spec.metadata["rubygems_mfa_required"] = "true"

  # Runtime dependencies: none, the gem is files.
end
