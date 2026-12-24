# frozen_string_literal: true

require_relative "../../dev/tokens"
require_relative "../../dev/token_render"

RSpec.describe Dev::TokenRender do
  let(:tokens) do
    Dev::Tokens.new(
      [Dev::Tokens::Token.new(name: "mint", value: "#4FD1A5", light: "#0F8A64")],
      [Dev::Tokens::Token.new(name: "glow", value: "rgba(1, 2, 3, 0.5)", light: nil)]
    )
  end

  describe ".css" do
    let(:variables) do
      [
        "  --aethor-mint: #4FD1A5;",
        "  --aethor-mint-for-light: #0F8A64;",
        "  --aethor-glow: rgba(1, 2, 3, 0.5);"
      ].join("\n")
    end

    it "puts every variable in :root, colors first" do
      expect(described_class.css(tokens)).to include(":root {\n#{variables}\n}")
    end

    it "says that the file is generated" do
      expect(described_class.css(tokens)).to start_with("/* #{described_class::HEADER} */")
    end
  end

  describe ".ruby" do
    it "is valid Ruby" do
      expect { RubyVM::InstructionSequence.compile(described_class.ruby(tokens)) }.not_to raise_error
    end

    it "defines the tables of both modules" do
      expect(described_class.ruby(tokens)).to include("module Colors", "module Effects", "VALUES = {", "FOR_LIGHT = {")
    end
  end
end
