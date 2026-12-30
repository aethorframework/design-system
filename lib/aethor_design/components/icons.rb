# frozen_string_literal: true

module AethorDesign
  module Components
    # The icons of the components: 16 px line drawings in `currentColor`, under `assets/components/icons/`. One for each
    # kind of node, one for the language of a microservice, one for each action on a node and for the header.
    module Icons
      # The keys, which are the names of the files.
      KEYS = %w[
        bell
        bolt
        bucket
        chart
        code
        compass
        copy
        cube
        database
        debug
        docs
        door
        gear
        globe
        grid
        lang-go
        lang-node
        lang-python
        lang-ruby
        lock
        logs
        mail
        more
        open
        play
        queue
        restart
        search
        shell
        split
        stop
        tests
        trace
        workspaces
      ].freeze

      # The icon of each kind of node a chip or a flyout shows: the kinds of the capabilities and `service` for a
      # microservice without a language of its own.
      BY_KIND = {
        "cache" => "bolt",
        "dashboards" => "grid",
        "database" => "database",
        "discovery" => "compass",
        "gateway" => "split",
        "ingress" => "door",
        "mail" => "mail",
        "messaging" => "queue",
        "metrics" => "chart",
        "service" => "code",
        "static_hosting" => "globe",
        "storage" => "bucket",
        "tls" => "lock",
        "tracing" => "trace",
        "tracing_backend" => "trace",
      }.freeze

      # The icon of a node whose kind has none.
      DEFAULT = "cube"

      class << self
        # @return [Array<String>] the files, relative to `assets/`, in the order of {KEYS}
        def files = KEYS.map { |key| "components/icons/#{key}.svg" }

        # @param kind [String, Symbol] a kind of node (`database`, `service`)
        # @return [String] the key of its icon, {DEFAULT} for a kind that has none
        def for_kind(kind) = BY_KIND.fetch(kind.to_s, DEFAULT)
      end
    end
  end
end
