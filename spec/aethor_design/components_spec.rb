# frozen_string_literal: true

RSpec.describe AethorDesign::Components do
  # Selectors the scripts use for what they themselves put on the page while it runs, so the reference page, which is
  # the page before the scripts run, does not have them.
  let(:drawn_by_scripts) { %w[.flyout.open .edge] }
  # Classes the markup carries that no style sheet names: hooks for the scripts and for the consumers' own styles.
  let(:hooks) { %w[] }

  describe ".files" do
    def all
      [
        *described_class.styles,
        *described_class.head_scripts,
        *described_class.graph_scripts,
        *described_class.icons,
      ]
    end

    it "lists every file under assets/components, and no other" do
      expect(described_class.files).to match_array(AethorDesign.files.grep(%r{\Acomponents/}))
    end

    it "lists the style sheets, the scripts of the head, the scripts of the graph, then the icons" do
      expect(described_class.files).to eq(all)
    end
  end

  describe ".styles" do
    it "are the sheets the reference page links after the brand tokens, in its order" do
      expect(ReferencePage.stylesheets).to eq(["css/tokens.css", *described_class.styles])
    end
  end

  describe ".head_scripts" do
    it "are the scripts the reference page loads first, in its order" do
      expect(ReferencePage.scripts.first(described_class.head_scripts.size)).to eq(described_class.head_scripts)
    end
  end

  describe ".graph_scripts" do
    it "are the scripts the reference page loads last, in its order" do
      expect(ReferencePage.scripts.last(described_class.graph_scripts.size)).to eq(described_class.graph_scripts)
    end

    it "load the parts of the graph before the graph" do
      expect(described_class.graph_scripts.last).to eq("components/scripts/architecture.js")
    end
  end

  describe "SCHEMA_VERSION" do
    it "is the version the contract in docs/components.md names" do
      contract = File.read(File.expand_path("../../docs/components.md", __dir__))
      expect(contract).to include("Contract version: #{described_class::SCHEMA_VERSION}")
    end
  end

  describe "the selectors of the scripts" do
    it "are found by at least one script" do
      expect(ComponentsContract.selectors).not_to be_empty
    end

    it "match an element of the reference page, unless a script draws it" do
      missing = (ComponentsContract.selectors - drawn_by_scripts).reject do |selector|
        ReferencePage.document.at_css(selector)
      end
      expect(missing).to be_empty
    end

    it "name the ids of the reference page when they look an element up by id" do
      expect(ComponentsContract.ids.reject { |id| ReferencePage.document.at_css("##{id}") }).to be_empty
    end
  end

  describe "the classes of the reference page" do
    it "are styled by a sheet, except the hooks" do
      unstyled = ReferencePage.classes.reject { |name| ComponentsContract.styled?(name) }
      expect(unstyled - hooks).to be_empty
    end
  end

  describe "the controls of the reference page" do
    let(:nested) do
      "button button, button a[href], a[href] button, a[href] a[href], [role=button] button, [role=button] a[href]"
    end

    it "has no control inside another one" do
      expect(ReferencePage.document.css(nested)).to be_empty
    end
  end
end
