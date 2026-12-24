# frozen_string_literal: true

require "yaml"

module Dev
  # The design tokens of `tokens/tokens.yml`, checked: the colors (`#RRGGBB`) and the effects (`rgba(r, g, b, a)`).
  class Tokens
    # Raised when the tokens are not valid.
    class Error < StandardError
    end

    # One token: a name with its value and, when the page is light, its other value.
    Token = Data.define(:name, :value, :light) do
      # @return [Array<String>] the CSS variables of the token, one per mode it has
      def css_lines
        lines = ["  --aethor-#{name}: #{value};"]
        lines << "  --aethor-#{name}-for-light: #{light};" if light
        lines
      end

      # @param attribute [Symbol] `:value` or `:light`
      # @return [String] the row of the Ruby table of that attribute
      def row(attribute)
        "    \"#{name}\" => \"#{public_send(attribute)}\","
      end
    end

    # Checks a table of tokens of one kind and turns it into {Token}s.
    class Parser
      HEX = /\A#\h{6}\z/
      RGBA = /\Argba\(\d{1,3}, \d{1,3}, \d{1,3}, (?:0|1|0?\.\d+)\)\z/
      NAME = /\A[a-z]+(?:-[a-z]+)*\z/
      FORMATS = { "colors" => [HEX, "#RRGGBB"], "effects" => [RGBA, "rgba(r, g, b, a)"] }.freeze

      def initialize(table, kind)
        @table = table
        @kind = kind
      end

      # @return [Array<Token>]
      def tokens
        raise Error, "#{@kind} must be a table of names" unless @table.is_a?(Hash) && !@table.empty?

        @table.map { |name, entry| token(name.to_s, entry) }
      end

      private

      def token(name, entry)
        validate(name, entry)
        light = entry["light"]
        Token.new(name:, value: checked(name, entry["value"]), light: (checked(name, light) if light))
      end

      def validate(name, entry)
        raise Error, "#{@kind} name #{name.inspect} must be lower-case words joined by dashes" unless NAME.match?(name)
        raise Error, "#{@kind} #{name} must have a value" unless entry.is_a?(Hash) && entry.key?("value")

        unknown = entry.keys - ["value", "light"]
        raise Error, "#{@kind} #{name} has an unknown key: #{unknown.join(", ")}" unless unknown.empty?
      end

      def checked(name, text)
        pattern, shape = FORMATS.fetch(@kind)
        return text if text.is_a?(String) && pattern.match?(text)

        raise Error, "#{@kind} #{name}: #{text.inspect} is not a valid #{shape}"
      end
    end

    class << self
      # @param path [String] the tokens file
      # @return [Tokens]
      def load(path)
        table = YAML.safe_load_file(path)
        raise Error, "#{path} must be a table with colors and effects" unless table.is_a?(Hash)

        new(Parser.new(table["colors"], "colors").tokens, Parser.new(table["effects"], "effects").tokens)
      rescue Errno::ENOENT
        raise Error, "#{path} not found"
      end
    end

    # @return [Array<Token>]
    attr_reader :colors

    # @return [Array<Token>]
    attr_reader :effects

    def initialize(colors, effects)
      @colors = colors
      @effects = effects
    end

    # @return [Hash{String => Array<Token>}] the tokens by the name of the Ruby module that holds them
    def sections
      { "Colors" => @colors, "Effects" => @effects }
    end
  end
end
