# frozen_string_literal: true

RSpec.describe ForbiddenTerms do
  subject(:scanner) { described_class.new(repository_root) }

  let(:repository_root) { File.expand_path("../..", __dir__) }

  it "contains no forbidden term in its public files" do
    expect(scanner.hits.map(&:to_s)).to eq([])
  end

  it "scans the packaged files, the gemspec and the specs" do
    expect(scanner.files).to include("lib/aethor_design.rb", "aethor-design-system.gemspec", "spec/spec_helper.rb")
  end

  context "with a font in the package" do
    include TmpRoot

    let(:repository_root) { root }

    before do
      FileUtils.mkdir_p(File.join(root, "assets/fonts"))
      FileUtils.mkdir_p(File.join(root, "lib"))
      FileUtils.touch(File.join(root, "assets/fonts/exo-2-latin-400.woff2"))
      FileUtils.touch(File.join(root, "lib/aethor_design.rb"))
    end

    it "does not read the binary files" do
      expect(scanner.files).to eq(["lib/aethor_design.rb"])
    end
  end

  it "scans the shipped assets and the tokens" do
    expect(scanner.files).to include("assets/css/brand.css", "assets/css/tokens.css", "tokens/tokens.yml")
  end

  it "does not scan the licence of the typeface" do
    expect(scanner.files).not_to include("assets/fonts/OFL-Exo2.txt")
  end

  it "keeps the shipped files neutral: no viewer, no tool" do
    expect(scanner.patterns_for("assets/css/brand.css")).to include(*described_class::Patterns::NEUTRAL)
  end

  it "does not ask the documentation to be neutral" do
    expect(scanner.patterns_for("README.md")).not_to include(*described_class::Patterns::NEUTRAL)
  end

  it "does not scan the gate's own files" do
    expect(scanner.files).not_to include(*described_class::Scope::GATE_FILES)
  end

  it "scans the documentation files" do
    expect(scanner.files).to include("README.md", "CHANGELOG.md", "AGENTS.md", "docs/architecture.md")
  end

  it "allows the bare word in documentation files" do
    expect(scanner.patterns_for("README.md")).not_to include(described_class::Patterns::BARE_WORD)
  end

  it "checks the bare word in other files" do
    expect(scanner.patterns_for("lib/aethor_design.rb")).to include(described_class::Patterns::BARE_WORD)
  end
end
