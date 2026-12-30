# frozen_string_literal: true

# The contrast between two colors, as WCAG 2 defines it, and the colors of the components' tokens.
module Contrast
  VAR = /\Avar\(--aethor-([\w-]+)\)\z/
  SUFFIX = "-for-light"

  module_function

  # @param foreground [String] `#RRGGBB`
  # @param background [String] `#RRGGBB`
  # @return [Float] the ratio, from 1 to 21
  def ratio(foreground, background)
    lighter, darker = [luminance(foreground), luminance(background)].sort.reverse
    (lighter + 0.05) / (darker + 0.05)
  end

  # @param value [String] a hex color, or `var(--aethor-name)` of the identity's palette (a name ending in
  #   `-for-light` is the value on a light page)
  # @return [String] `#RRGGBB`
  def resolve(value)
    name = value[VAR, 1]
    return value unless name
    return AethorDesign::Colors::FOR_LIGHT.fetch(name.delete_suffix(SUFFIX)) if name.end_with?(SUFFIX)

    AethorDesign::Colors::VALUES.fetch(name)
  end

  # @param hex [String] `#RRGGBB`
  # @return [Float] the relative luminance
  def luminance(hex)
    red, green, blue = hex.delete("#").scan(/../).map { |pair| channel(pair.to_i(16) / 255.0) }
    (0.2126 * red) + (0.7152 * green) + (0.0722 * blue)
  end

  # @param value [Float] a channel, from 0 to 1
  # @return [Float] the channel in linear light
  def channel(value)
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055)**2.4
  end
end
