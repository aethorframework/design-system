# frozen_string_literal: true

RSpec.describe AethorDesign::Components::Icons do
  let(:icon_files) { AethorDesign.files.grep(%r{\Acomponents/icons/}) }

  describe "KEYS" do
    it "has a file under assets/components/icons for each key, and no file more" do
      expect(described_class.files).to match_array(icon_files)
    end

    it "has no key twice" do
      expect(described_class::KEYS.uniq).to eq(described_class::KEYS)
    end
  end

  describe ".files" do
    it "lists paths the gem ships" do
      expect(described_class.files - AethorDesign.files).to be_empty
    end

    it "is what the components list as their icons" do
      expect(AethorDesign::Components.icons).to eq(described_class.files)
    end
  end

  describe "an icon file" do
    let(:drawings) { described_class.files.map { |name| File.read(AethorDesign.path(name)) } }

    it "is a 16 px drawing" do
      expect(drawings.reject { |drawing| drawing.include?('viewBox="0 0 16 16"') }).to be_empty
    end

    it "takes the color of its text" do
      expect(drawings.reject { |drawing| drawing.include?('stroke="currentColor"') }).to be_empty
    end

    it "carries no color of its own" do
      expect(drawings.grep(/#[0-9a-fA-F]{3,6}\b|rgb\(/)).to be_empty
    end
  end

  describe "BY_KIND" do
    it "points every kind at an icon of KEYS" do
      expect(described_class::BY_KIND.values - described_class::KEYS).to be_empty
    end
  end

  describe ".for_kind" do
    it "gives the icon of a kind" do
      expect(described_class.for_kind("database")).to eq("database")
    end

    it "takes a symbol" do
      expect(described_class.for_kind(:cache)).to eq("bolt")
    end

    it "gives both kinds of tracing the same icon" do
      expect(described_class.for_kind("tracing_backend")).to eq(described_class.for_kind("tracing"))
    end

    it "gives a kind it does not know the default icon" do
      expect(described_class.for_kind("unheard")).to eq(described_class::DEFAULT)
    end
  end
end
