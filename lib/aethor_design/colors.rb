# frozen_string_literal: true

# Generated from tokens/tokens.yml by bin/generate. Do not edit by hand.

module AethorDesign
  # The colors of the identity. `VALUES` is the value on a dark page and `FOR_LIGHT` the value on a
  # light one, for the names that have one.
  module Colors
    VALUES = {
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
    }.freeze

    FOR_LIGHT = {
      "mint" => "#0F8A64",
      "coral" => "#C7354A",
    }.freeze
  end

  # The effects of the identity. `VALUES` is the value on a dark page and `FOR_LIGHT` the value on a
  # light one, for the names that have one.
  module Effects
    VALUES = {
      "glow" => "rgba(142, 119, 255, 0.28)",
      "glow-warm" => "rgba(204, 119, 5, 0.14)",
      "shadow" => "rgba(0, 0, 0, 0.7)",
    }.freeze

    FOR_LIGHT = {
      "glow" => "rgba(128, 100, 240, 0.22)",
      "glow-warm" => "rgba(180, 83, 5, 0.1)",
      "shadow" => "rgba(42, 45, 79, 0.35)",
    }.freeze
  end
end
