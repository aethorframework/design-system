# frozen_string_literal: true

require "forwardable"
require_relative "aethor_design/version"
require_relative "aethor_design/colors"
require_relative "aethor_design/assets"
require_relative "aethor_design/components"

# The web identity of the Aethor tools: color tokens, logo, typeface, brand stylesheet and brand script, as plain
# files a tool copies into the pages it generates. The gem knows no tool and no viewer.
#
#   AethorDesign.path("fonts/exo-2-latin-400.woff2") # => "/.../assets/fonts/exo-2-latin-400.woff2"
#   AethorDesign.files                               # => ["css/brand.css", "css/tokens.css", ...]
#   AethorDesign.copy_to("public/aethor")            # the tree, keeping its layout
#   AethorDesign::Colors::VALUES["aether"]           # => "#8064F0"
#   AethorDesign::Components.files                   # => ["components/styles/tokens.css", ...] in load order
module AethorDesign
  # The files of the gem.
  FILES = Assets.new.freeze

  extend SingleForwardable

  # @!method files
  #   @return [Array<String>] every file under `assets/`, relative to it, sorted
  # @!method path(name)
  #   @param name [String] a file relative to `assets/`
  #   @return [String] its absolute path
  #   @raise [Assets::UnknownAsset] when `name` is not one of {files}
  # @!method copy_to(directory, only: nil)
  #   @param directory [String] where the tree goes; it is created
  #   @param only [String, Array<String>, nil] glob patterns of the files to copy; every file when nil
  #   @return [Array<String>] the files copied, relative to `directory`
  def_delegators "AethorDesign::FILES", :files, :path, :copy_to
end
