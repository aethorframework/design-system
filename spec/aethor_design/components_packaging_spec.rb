# frozen_string_literal: true

RSpec.describe AethorDesign::Components do
  let(:files) { Gem::Specification.load(File.expand_path("../../aethor-design-system.gemspec", __dir__)).files }

  it "is shipped with the gem" do
    expect(files).to include(*described_class.files.map { |name| "assets/#{name}" })
  end

  it "has its Ruby entry shipped with the gem" do
    expect(files).to include("lib/aethor_design/components.rb")
  end

  it "is shipped without the JavaScript development tools" do
    tools = %w[package.json package-lock.json .node-version eslint.config.js vitest.config.js .prettierrc.json]
    expect(files & tools).to be_empty
  end

  it "is shipped without the tests" do
    expect(files.grep(%r{\A(?:test|spec|node_modules)/})).to be_empty
  end
end
