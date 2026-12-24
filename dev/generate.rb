# frozen_string_literal: true

require "fileutils"
require_relative "tokens"
require_relative "token_render"

module Dev
  # Maintainer helper (`bin/generate`): the two files derived from `tokens/tokens.yml`, the stylesheet of variables
  # and the Ruby tables of values. {#write} writes the ones that changed; {#stale} only names them.
  class Generate
    # Raised when the tokens are not valid.
    Error = Tokens::Error

    TOKENS_PATH = "tokens/tokens.yml"
    CSS_PATH = "assets/css/tokens.css"
    RUBY_PATH = "lib/aethor_design/colors.rb"

    # @param root [String] the checkout
    def initialize(root: Dir.pwd)
      @root = File.expand_path(root)
    end

    # @return [Array<String>] the paths whose content differs from what the tokens give
    def stale
      changed.keys
    end

    # @return [Array<String>] the paths written
    def write
      changed.each { |path, text| write_file(path, text) }.keys
    end

    private

    def changed
      outputs.reject { |path, text| current?(path, text) }
    end

    def outputs
      tokens = Tokens.load(File.join(@root, TOKENS_PATH))
      { CSS_PATH => TokenRender.css(tokens), RUBY_PATH => TokenRender.ruby(tokens) }
    end

    def current?(path, text)
      file = File.join(@root, path)
      File.file?(file) && File.read(file) == text
    end

    def write_file(path, text)
      file = File.join(@root, path)
      FileUtils.mkdir_p(File.dirname(file))
      File.write(file, text)
    end
  end
end
