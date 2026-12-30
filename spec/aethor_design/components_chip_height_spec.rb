# frozen_string_literal: true

RSpec.describe AethorDesign::Components do
  describe "the height of a chip in chips.css" do
    let(:styles) { File.read(AethorDesign.path("components/styles/chips.css")) }
    let(:line) { styles[/^\.chip-line \{.*?\n\}/m] }
    let(:top) { styles[/^\.chip-top \{.*?\n\}/m] }

    it "gives the second line a fixed height, so a chip without a description is as tall as the others" do
      expect(line).to match(/^  height: [\d.]+em;$/)
    end

    it "sets the line height the fixed height is a multiple of" do
      expect(line).to match(/^  line-height: [\d.]+;$/)
    end

    it "gives the first line a fixed height, whatever buttons it holds" do
      expect(top).to match(/^  height: [\d.]+rem;$/)
    end
  end
end
