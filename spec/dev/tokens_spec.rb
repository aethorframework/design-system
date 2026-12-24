# frozen_string_literal: true

require_relative "../../dev/tokens"

RSpec.describe Dev::Tokens do
  include TmpRoot

  let(:path) { File.join(root, "tokens.yml") }

  describe ".load" do
    before do
      File.write(path, <<~YAML)
        colors:
          void:
            value: "#070818"
          mint:
            value: "#4FD1A5"
            light: "#0F8A64"
        effects:
          shadow:
            value: "rgba(0, 0, 0, 0.7)"
      YAML
    end

    it "reads the colors in the order of the file" do
      expect(described_class.load(path).colors.map(&:name)).to eq(%w[void mint])
    end

    it "reads the light value of a color that has one" do
      expect(described_class.load(path).colors.map(&:light)).to eq([nil, "#0F8A64"])
    end

    it "reads the effects" do
      expect(described_class.load(path).effects.map(&:value)).to eq(["rgba(0, 0, 0, 0.7)"])
    end

    it "groups the tokens by the module that holds them" do
      expect(described_class.load(path).sections.keys).to eq(%w[Colors Effects])
    end
  end

  describe Dev::Tokens::Token do
    let(:plain) { described_class.new(name: "void", value: "#070818", light: nil) }
    let(:both) { described_class.new(name: "mint", value: "#4FD1A5", light: "#0F8A64") }

    it "gives one CSS variable when it has no light value" do
      expect(plain.css_lines).to eq(["  --aethor-void: #070818;"])
    end

    it "gives a second CSS variable for the light value" do
      expect(both.css_lines).to eq(["  --aethor-mint: #4FD1A5;", "  --aethor-mint-for-light: #0F8A64;"])
    end

    it "gives the row of a Ruby table for an attribute" do
      expect(both.row(:light)).to eq("    \"mint\" => \"#0F8A64\",")
    end
  end
end
