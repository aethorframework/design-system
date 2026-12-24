# frozen_string_literal: true

module Dev
  # The two files derived from the tokens: the stylesheet of variables and the Ruby tables of values.
  class TokenRender
    HEADER = "Generated from tokens/tokens.yml by bin/generate. Do not edit by hand."

    class << self
      # @param tokens [Tokens]
      # @return [String] `assets/css/tokens.css`
      def css(tokens)
        new(tokens).css
      end

      # @param tokens [Tokens]
      # @return [String] `lib/aethor_design/colors.rb`
      def ruby(tokens)
        new(tokens).ruby
      end
    end

    def initialize(tokens)
      @sections = tokens.sections
    end

    # @return [String]
    def css
      lines = @sections.values.flatten.flat_map(&:css_lines)
      "/* #{HEADER} */\n\n:root {\n#{lines.join("\n")}\n}\n"
    end

    # @return [String]
    def ruby
      sections = @sections.keys.map { |name| section(name) }.join("\n")
      "# frozen_string_literal: true\n\n# #{HEADER}\n\nmodule AethorDesign\n#{sections}end\n"
    end

    private

    def section(name)
      <<~RUBY.gsub(/^(?=.)/, "  ")
        # The #{name.downcase} of the identity. `VALUES` is the value on a dark page and `FOR_LIGHT` the value on a
        # light one, for the names that have one.
        module #{name}
        #{table(name, "VALUES", :value)}

        #{table(name, "FOR_LIGHT", :light)}
        end
      RUBY
    end

    def table(name, constant, attribute)
      rows = @sections.fetch(name).select(&attribute).map { |token| token.row(attribute) }
      "  #{constant} = {\n#{rows.join("\n")}\n  }.freeze"
    end
  end
end
