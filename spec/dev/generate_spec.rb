# frozen_string_literal: true

require "fileutils"
require_relative "../../dev/generate"

RSpec.describe Dev::Generate do
  include TmpRoot

  let(:repo) { File.expand_path("../..", __dir__) }

  let(:tokens) do
    <<~YAML
      colors:
        void:
          value: "#070818"
        mint:
          value: "#4FD1A5"
          light: "#0F8A64"
      effects:
        glow:
          value: "rgba(142, 119, 255, 0.28)"
          light: "rgba(128, 100, 240, 0.22)"
    YAML
  end

  def write_tokens(text)
    FileUtils.mkdir_p(File.join(root, "tokens"))
    File.write(File.join(root, "tokens/tokens.yml"), text)
  end

  def read(path)
    File.read(File.join(root, path))
  end

  describe "the files of this repository" do
    it "are what the tokens give" do
      expect(described_class.new(root: repo).stale).to eq([])
    end
  end

  describe "#write and #stale" do
    let(:paths) { %w[assets/css/tokens.css lib/aethor_design/colors.rb] }

    let(:css) do
      <<~CSS
        /* Generated from tokens/tokens.yml by bin/generate. Do not edit by hand. */

        :root {
          --aethor-void: #070818;
          --aethor-mint: #4FD1A5;
          --aethor-mint-for-light: #0F8A64;
          --aethor-glow: rgba(142, 119, 255, 0.28);
          --aethor-glow-for-light: rgba(128, 100, 240, 0.22);
        }
      CSS
    end

    let(:tables) do
      [
        "# Generated from tokens/tokens.yml by bin/generate. Do not edit by hand.",
        "\"void\" => \"#070818\",",
        "\"mint\" => \"#0F8A64\",",
        "FOR_LIGHT = {",
      ]
    end

    before do
      write_tokens(tokens)
    end

    it "writes the stylesheet with a variable per token and per light value" do
      described_class.new(root:).write
      expect(read("assets/css/tokens.css")).to eq(css)
    end

    it "writes the Ruby tables, with a header that says the file is generated" do
      described_class.new(root:).write
      expect(read("lib/aethor_design/colors.rb")).to include(*tables)
    end

    it "reports what it wrote" do
      expect(described_class.new(root:).write).to eq(paths)
    end

    it "reports nothing the second time" do
      described_class.new(root:).write
      expect(described_class.new(root:).write).to eq([])
    end

    it "#stale names the files that differ" do
      expect(described_class.new(root:).stale).to eq(paths)
    end

    it "#stale writes nothing" do
      described_class.new(root:).stale
      expect(File).not_to exist(File.join(root, "assets"))
    end

    it "#stale finds a file edited after generation" do
      described_class.new(root:).write
      File.write(File.join(root, "assets/css/tokens.css"), "edited")
      expect(described_class.new(root:).stale).to eq(["assets/css/tokens.css"])
    end
  end

  describe "invalid tokens" do
    def message_for(text)
      write_tokens(text)
      described_class.new(root:).write
      nil
    rescue described_class::Error => error
      error.message
    end

    it "rejects a color that is not #RRGGBB" do
      expect(message_for(tokens.sub("#070818", "#070"))).to eq("colors void: \"#070\" is not a valid #RRGGBB")
    end

    it "rejects an effect that is not rgba" do
      expect(message_for(tokens.sub("rgba(142, 119, 255, 0.28)", "#8E77FF")))
        .to eq("effects glow: \"#8E77FF\" is not a valid rgba(r, g, b, a)")
    end

    it "rejects a name that is not lower-case words" do
      expect(message_for(tokens.sub("void:", "Void:"))).to include("colors name \"Void\"")
    end

    it "rejects an unknown key" do
      text = tokens.sub("    light: \"#0F8A64\"", "    dark: \"#0F8A64\"")
      expect(message_for(text)).to eq("colors mint has an unknown key: dark")
    end

    it "rejects a token without a value" do
      text = tokens.sub("    value: \"#070818\"", "    light: \"#070818\"")
      expect(message_for(text)).to eq("colors void must have a value")
    end

    it "rejects a missing table" do
      expect(message_for("effects: {}\n")).to eq("colors must be a table of names")
    end

    it "rejects a file that is not a table" do
      expect(message_for("- colors\n")).to include("must be a table with colors and effects")
    end

    it "rejects a missing file" do
      expect { described_class.new(root:).write }
        .to raise_error(described_class::Error, %r{tokens/tokens.yml not found})
    end
  end
end
