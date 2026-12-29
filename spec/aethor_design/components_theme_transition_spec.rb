# frozen_string_literal: true

RSpec.describe AethorDesign::Components do
  let(:styles) { File.read(AethorDesign.path("components/styles/#{name}.css")) }
  let(:themed_properties) { %w[background-color color border-color box-shadow fill stroke] }

  describe "the theme transition in tokens.css" do
    let(:name) { "tokens" }

    it "sets how long a switch of theme takes" do
      expect(styles).to include("--theme-duration: 500ms;")
    end
  end

  describe "the theme transition in base.css" do
    let(:name) { "base" }

    it "fades the page over that duration" do
      expect(styles).to include("background-color var(--theme-duration) ease, color var(--theme-duration) ease")
    end
  end

  describe "the theme transition in motion.css" do
    let(:name) { "motion" }
    let(:rule) { styles[/@media \(prefers-reduced-motion: no-preference\) \{.*?\n\}/m] }

    it "has a rule for a switch of theme, for readers who do not ask for less motion" do
      expect(rule).to include(":root.theme-switching *")
    end

    it "gives each themed property the shared duration" do
      expect(themed_properties.reject { |property| rule.include?("#{property} var(--theme-duration) ease") })
        .to be_empty
    end

    it "makes the rule win over the transitions the components set" do
      expect(rule).to include("!important")
    end

    it "still turns every transition off for a reader who asks for less motion" do
      expect(styles).to match(/prefers-reduced-motion: reduce\) \{.*transition: none !important/m)
    end
  end
end
