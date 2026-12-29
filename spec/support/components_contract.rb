# frozen_string_literal: true

# What the scripts and the sheets of the components say about the page they draw, read from the files, for the specs of
# the contract (`docs/components.md`).
module ComponentsContract
  ID_CALL = /getElementById\(\s*(["'])(.+?)\1/
  SELECTOR_CALL = /(?:querySelector(?:All)?|closest|matches)\(\s*(["'])(.+?)\1/

  module_function

  # @return [Array<String>] the scripts of the components, relative to `assets/`
  def scripts
    AethorDesign::Components.files.grep(%r{/scripts/})
  end

  # @return [String] the text of every style sheet of the components
  def sheets
    AethorDesign::Components.styles.map { |name| File.read(AethorDesign.path(name)) }.join
  end

  # @return [Array<String>] each selector the scripts look an element up by, one per comma, without duplicates
  def selectors
    matches(SELECTOR_CALL)
      .reject { |selector| selector.end_with?("=") } # the start of a selector the script finishes with a value
      .flat_map { |selector| selector.split(",").map(&:strip) }
      .uniq
  end

  # @return [Array<String>] each id the scripts look an element up by
  def ids
    matches(ID_CALL)
  end

  # @param name [String] a class
  # @return [Boolean] whether a sheet names it as a selector
  def styled?(name)
    sheets.match?(/\.#{Regexp.escape(name)}(?![\w-])/)
  end

  # @param pattern [Regexp] with the quote as its first group and the text as its second
  # @return [Array<String>]
  def matches(pattern)
    scripts
      .flat_map { |name| File.read(AethorDesign.path(name)).scan(pattern) }
      .map(&:last)
      .uniq
  end
end
