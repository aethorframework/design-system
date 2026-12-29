# frozen_string_literal: true

module AethorDesign
  # The components of the Aethor pages (the apps portal and whatever draws the same way): their style sheets and
  # their scripts, under `assets/components/`, in the order a page loads them. The markup is each consumer's own;
  # what binds a consumer to these files is the contract in `docs/components.md`, whose version is {SCHEMA_VERSION}.
  #
  #   AethorDesign::Components.styles        # => ["components/styles/tokens.css", ...] in load order
  #   AethorDesign::Components.head_scripts  # => ["components/scripts/theme.js", ...] linked in the head
  #   AethorDesign::Components.graph_scripts # => ["components/scripts/architecture/links.js", ...] at the page's end
  module Components
    # The version of the contract: a change to a class, a data attribute, the DOM the scripts read or the schema of
    # the graph's data bumps it.
    SCHEMA_VERSION = 1

    # The style sheets, in the order the page links them (after the brand tokens, `css/tokens.css`).
    STYLES = %w[
      tokens
      fonts
      base
      hero
      page
      card
      capability
      flyout
      footer
      motion
      graph
      blueprint
      links
      toolbar
      legend
      sidebar
      chips
    ].map { |name| "components/styles/#{name}.css" }.freeze

    # The scripts of the head: the theme runs before the first paint, the others wait for the page.
    HEAD_SCRIPTS = %w[theme sidebar flyout copy footer].map { |name| "components/scripts/#{name}.js" }.freeze

    # The scripts at the end of the page: the parts of the graph, then the graph, which joins them.
    GRAPH_SCRIPTS = %w[
      architecture/links
      architecture/view
      architecture/pointer
      architecture/toolbar
      architecture/legend
      architecture
    ].map { |name| "components/scripts/#{name}.js" }.freeze

    class << self
      # @return [Array<String>] the style sheets, relative to `assets/`, in load order
      def styles = STYLES

      # @return [Array<String>] the scripts to link in the head, relative to `assets/`, in load order
      def head_scripts = HEAD_SCRIPTS

      # @return [Array<String>] the scripts to link at the end of the page, relative to `assets/`, in load order
      def graph_scripts = GRAPH_SCRIPTS

      # @return [Array<String>] every file of the components, relative to `assets/`, in load order
      def files = [*styles, *head_scripts, *graph_scripts]
    end
  end
end
