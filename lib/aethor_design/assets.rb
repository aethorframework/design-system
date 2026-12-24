# frozen_string_literal: true

require "fileutils"

module AethorDesign
  # The files of the gem under `assets/`, found by their path relative to that directory.
  class Assets
    # Raised when a name is not one of the files of the gem.
    class UnknownAsset < ArgumentError
    end

    ROOT = File.expand_path("../../assets", __dir__)

    # @param root [String] the directory that holds the files
    def initialize(root = ROOT)
      @root = root
    end

    # @return [Array<String>] every file, relative to the root, sorted
    def files
      Dir.glob("**/*", base: @root).select { |name| File.file?(File.join(@root, name)) }.sort
    end

    # @param name [String] a file relative to the root, such as `fonts/exo-2-latin-400.woff2`
    # @return [String] its absolute path
    # @raise [UnknownAsset] when `name` is not one of {#files}
    def path(name)
      file = files.find { |candidate| candidate == name.to_s }
      raise UnknownAsset, "unknown asset #{name.inspect}" unless file

      File.join(@root, file)
    end

    # @param directory [String] where the tree goes; it is created
    # @param only [String, Array<String>, nil] glob patterns, relative to the root, of the files to copy (`css/*`,
    #   `fonts/**/*.woff2`); every file when nil
    # @return [Array<String>] the files copied, relative to `directory`
    def copy_to(directory, only: nil)
      chosen(only).each { |name| copy(name, directory) }
    end

    private

    def chosen(only)
      patterns = Array(only)
      return files if patterns.empty?

      patterns.flat_map { |pattern| Dir.glob(pattern, File::FNM_EXTGLOB, base: @root) }.sort.uniq & files
    end

    def copy(name, directory)
      target = File.join(directory, name)
      FileUtils.mkdir_p(File.dirname(target))
      FileUtils.cp(path(name), target)
    end
  end
end
