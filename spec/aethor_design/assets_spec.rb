# frozen_string_literal: true

require "fileutils"
require "digest"
require "rexml/document"

RSpec.describe AethorDesign::Assets do
  include TmpRoot

  subject(:assets) { described_class.new }

  let(:css) { assets.files.grep(/\.css\z/) }
  let(:expected_files) { (identity_files + AethorDesign::Components.files).sort }

  let(:identity_files) do
    %w[
      css/brand.css
      css/tokens.css
      fonts/OFL-Exo2.txt
      fonts/exo-2-latin-400.woff2
      fonts/exo-2-latin-600.woff2
      js/brand.js
      logo/aethor-logo.svg
    ]
  end

  describe "#files" do
    it "lists every file of the tree, sorted" do
      expect(assets.files).to eq(expected_files)
    end

    it "lists files that exist and are not empty" do
      sizes = assets.files.map { |name| File.size(assets.path(name)) }
      expect(sizes).to all(be > 0)
    end
  end

  describe "#path" do
    it "gives the absolute path of a file" do
      expect(assets.path("logo/aethor-logo.svg")).to eq(File.join(described_class::ROOT, "logo/aethor-logo.svg"))
    end

    it "raises for a name that is not a file of the gem" do
      expect { assets.path("css/missing.css") }.to raise_error(described_class::UnknownAsset, /css\/missing\.css/)
    end

    it "raises for a path that leaves the tree" do
      expect { assets.path("../lib/aethor_design.rb") }.to raise_error(described_class::UnknownAsset)
    end
  end

  describe "#copy_to" do
    it "copies the tree keeping its layout" do
      assets.copy_to(root)
      expect(Dir.glob("**/*", base: root).select { |name| File.file?(File.join(root, name)) }.sort)
        .to eq(expected_files)
    end

    it "reports the files it copied" do
      expect(assets.copy_to(root)).to eq(expected_files)
    end

    it "copies the bytes" do
      assets.copy_to(root)
      expect(File.binread(File.join(root, "fonts/exo-2-latin-400.woff2")))
        .to eq(File.binread(assets.path("fonts/exo-2-latin-400.woff2")))
    end

    it "copies only the files that match, with a pattern or a list" do
      expect(assets.copy_to(root, only: %w[css/* logo/*.svg]))
        .to eq(%w[css/brand.css css/tokens.css logo/aethor-logo.svg])
    end

    it "creates the directory" do
      target = File.join(root, "public", "aethor")
      assets.copy_to(target, only: "logo/*")
      expect(File).to exist(File.join(target, "logo/aethor-logo.svg"))
    end

    it "finds every URL of brand.css in the copy" do
      assets.copy_to(root)
      urls = File.read(File.join(root, "css/brand.css")).scan(/url\("([^"]+)"\)|@import "([^"]+)"/).flatten.compact
      expect(urls.map { |url| File.exist?(File.expand_path(url, File.join(root, "css"))) }).to all(be(true))
    end
  end

  describe "the stylesheets" do
    # A fragment (`#edge-shadow`, an element of the page) and a data URI are not files of the tree.
    let(:files) { sources.reject { |_name, url| url.start_with?("data:", "#") } }

    let(:sources) do
      css.flat_map do |name|
        text = File.read(assets.path(name))
        text.scan(/(?:url\(|@import\s+)["']?([^"')\s;]+)/).flatten.map { |url| [name, url] }
      end
    end

    it "refer to nothing that is not in the tree" do
      found = files.map { |name, url| File.exist?(File.expand_path(url, File.dirname(assets.path(name)))) }
      expect(found).to all(be(true))
    end

    it "load nothing from another host or from an absolute path" do
      expect(sources.map(&:last).grep(%r{\A(?:[a-z]+:)?//|\A/})).to be_empty
    end
  end

  describe "the brand script" do
    let(:script) { File.read(assets.path("js/brand.js")) }
    let(:styled) { File.read(assets.path("css/brand.css")).scan(/\.(aethor-[a-z-]+)/).flatten.uniq }

    it "builds only elements brand.css styles, but the hook a viewer's script finds the credit's link by" do
      built = script.scan(/(?:className = |span\(|link\()"(aethor-[a-z-]+)"/).flatten.uniq
      expect(built - styled).to eq(["aethor-credit-link"])
    end

    it "finds the logo where copy_to puts it" do
      logo = script[%r{"(\.\./logo/[^"]+)"}, 1]
      expect(File).to exist(File.expand_path(logo, File.dirname(assets.path("js/brand.js"))))
    end

    it "loads nothing from another host" do
      expect(script.scan(%r{https?://[^"\s]+}).uniq).to eq(["https://aethorframework.org/"])
    end
  end

  describe "the files the tools copy today" do
    # SHA-256 (first 16 characters) of the identical copies found in the tools (docs/inventory.md of the plan). A
    # change here is a change of the brand in every tool.
    let(:pinned) do
      {
        "logo/aethor-logo.svg" => "4a0b109eb9f84102",
        "fonts/exo-2-latin-400.woff2" => "49c9cd329161f5c5",
        "fonts/exo-2-latin-600.woff2" => "fd2112e53440975a",
        "fonts/OFL-Exo2.txt" => "7644b74e07215f62"
      }
    end

    it "are byte for byte the ones the tools have" do
      digests = pinned.keys.to_h { |name| [name, Digest::SHA256.file(assets.path(name)).hexdigest[0, 16]] }
      expect(digests).to eq(pinned)
    end
  end

  describe "the logo" do
    it "is valid SVG" do
      document = REXML::Document.new(File.read(assets.path("logo/aethor-logo.svg")))
      expect(document.root.name).to eq("svg")
    end
  end

  describe "the fonts" do
    it "carry the licence of the typeface" do
      expect(File.read(assets.path("fonts/OFL-Exo2.txt"))).to include("SIL OPEN FONT LICENSE Version 1.1", "Exo 2")
    end

    it "are WOFF2" do
      magic = assets.files.grep(/\.woff2\z/).map { |name| File.binread(assets.path(name), 4) }
      expect(magic).to all(eq("wOF2"))
    end
  end
end
