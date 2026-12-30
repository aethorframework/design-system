# frozen_string_literal: true

RSpec.describe AethorDesign::Components do
  let(:tokens) { File.read(AethorDesign.path("components/styles/tokens.css")) }
  let(:states) { %w[running error warning stopped available] }
  let(:backgrounds) { { "dark" => "void", "light" => "ice" } }

  def status_colors(theme)
    block = tokens[/:root\[data-theme="#{theme}"\] \{.*?\n\}/m]
    block.scan(/--status-(\w+): (.+);/).to_h.transform_values { |value| Contrast.resolve(value) }
  end

  def background(theme)
    AethorDesign::Colors::VALUES.fetch(backgrounds.fetch(theme))
  end

  lit_states = %w[running error warning available]

  %w[dark light].each do |theme|
    describe "the status colors of the #{theme} theme in tokens.css" do
      it "name every state of a node" do
        expect(status_colors(theme).keys).to match_array(states)
      end

      lit_states.each do |state|
        it "make a #{state} led readable on the page (3:1)" do
          expect(Contrast.ratio(status_colors(theme).fetch(state), background(theme))).to be >= 3
        end
      end
    end
  end

  describe "the running led" do
    it "is the green of the first chip the portal drew, on a dark page" do
      expect(status_colors("dark").fetch("running")).to eq("#02d77d")
    end
  end
end
