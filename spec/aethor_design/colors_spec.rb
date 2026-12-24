# frozen_string_literal: true

# The values the consumers have today (docs/inventory.md of the plan, read on 2026-12-24). A change here is a change
# of the brand and shows up in every tool that copies the files.
RSpec.describe AethorDesign::Colors do
  let(:css) { File.read(File.expand_path("../../assets/css/tokens.css", __dir__)) }
  let(:for_light) { { "mint" => "#0F8A64", "coral" => "#C7354A" } }

  let(:values) do
    {
      "aether-light" => "#8E77FF",
      "aether" => "#8064F0",
      "aether-deep" => "#6943E0",
      "thor-light" => "#CC7705",
      "thor" => "#B45305",
      "thor-deep" => "#9E4904",
      "void" => "#070818",
      "night" => "#14162E",
      "slate" => "#2A2D4F",
      "fog" => "#A9ACCB",
      "ice" => "#F4F5FF",
      "mint" => "#4FD1A5",
      "coral" => "#FF6B7A",
    }
  end

  let(:effect_values) do
    {
      "glow" => "rgba(142, 119, 255, 0.28)",
      "glow-warm" => "rgba(204, 119, 5, 0.14)",
      "shadow" => "rgba(0, 0, 0, 0.7)"
    }
  end

  let(:effect_for_light) do
    {
      "glow" => "rgba(128, 100, 240, 0.22)",
      "glow-warm" => "rgba(180, 83, 5, 0.1)",
      "shadow" => "rgba(42, 45, 79, 0.35)"
    }
  end

  it "has the values the consumers have today" do
    expect(described_class::VALUES).to eq(values)
  end

  it "has the values for a light page" do
    expect(described_class::FOR_LIGHT).to eq(for_light)
  end

  it "has the effects the consumers have today" do
    expect(AethorDesign::Effects::VALUES).to eq(effect_values)
  end

  it "has the effects for a light page" do
    expect(AethorDesign::Effects::FOR_LIGHT).to eq(effect_for_light)
  end

  it "has a CSS variable for each value" do
    variables = css.scan(/(--aethor-[a-z-]+): ([^;]+);/).to_h
    expected = [values, effect_values, for_light, effect_for_light].each_with_index.flat_map do |table, index|
      table.map { |name, value| ["--aethor-#{name}#{"-for-light" if index > 1}", value] }
    end
    expect(variables).to eq(expected.to_h)
  end

  it "is frozen" do
    expect(described_class::VALUES).to be_frozen
  end
end
