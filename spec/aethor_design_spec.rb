# frozen_string_literal: true

RSpec.describe AethorDesign do
  describe ".files" do
    it "is what the assets give" do
      expect(described_class.files).to eq(described_class::FILES.files)
    end
  end

  describe ".path" do
    it "gives the absolute path of an asset" do
      expect(File).to exist(described_class.path("css/brand.css"))
    end

    it "raises for an unknown asset" do
      expect { described_class.path("nope") }.to raise_error(AethorDesign::Assets::UnknownAsset)
    end
  end

  describe ".copy_to" do
    include TmpRoot

    it "copies the files that match" do
      expect(described_class.copy_to(root, only: "css/*")).to eq(%w[css/brand.css css/tokens.css])
    end
  end

  describe "VERSION" do
    it "is a semantic version" do
      expect(described_class::VERSION).to match(/\A\d+\.\d+\.\d+\z/)
    end
  end
end
