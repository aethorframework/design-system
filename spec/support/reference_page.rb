# frozen_string_literal: true

require "nokogiri"

# The reference page of the components: an apps portal as an Aethor tool renders it, linked to the files of the gem at
# their paths under `assets/`. The contract of `docs/components.md` is checked against it.
module ReferencePage
  PATH = File.expand_path("../fixtures/components/reference.html", __dir__)

  module_function

  # @return [Nokogiri::HTML5::Document]
  def document
    Nokogiri::HTML5(File.read(PATH))
  end

  # @return [Array<String>] the `href` of every style sheet the page links, in order
  def stylesheets
    document.css("link[rel=stylesheet]").map { |link| link["href"] }
  end

  # @return [Array<String>] the `src` of every script the page loads, in order
  def scripts
    document.css("script[src]").map { |script| script["src"] }
  end

  # @return [Array<String>] every class that an element of the page carries
  def classes
    document
      .css("[class]")
      .flat_map { |element| element["class"].split }
      .uniq
      .sort
  end
end
