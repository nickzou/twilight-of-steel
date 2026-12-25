// The script editor's Format panel (inc/script-formats.php).
//
// A script has exactly one format, which decides the blocks it's written in.
// The panel replaces the format taxonomy's checkboxes with a single choice.
// Changing the format swaps the blocks the editor offers, and a script that's
// still empty, or still just its old format's starting template, is reset to
// the new format's template. Anything written already is kept as it is.
//
// A format can bring its own canvas styles (a novel draft's page), added
// while it's chosen and taken away when it isn't.
//
// Comic scripts also pick the comic chapter they become. The panel links the
// script's printable version (inc/script-print.php).
(() => {
  const {
    createBlocksFromInnerBlocksTemplate,
    isUnmodifiedDefaultBlock,
    serialize,
  } = wp.blocks;
  const { Button, ComboboxControl, Notice, RadioControl } = wp.components;
  const { dispatch, select, useDispatch, useSelect } = wp.data;
  const { PluginDocumentSettingPanel } = wp.editor;
  const { createElement: h, useEffect, useState } = wp.element;
  const { __ } = wp.i18n;
  const { registerPlugin } = wp.plugins;
  const { formats, default: fallback, printUrl } = window.twilightScriptFormats;

  const formatOf = (terms) =>
    Object.keys(formats).find((slug) => terms?.includes(formats[slug].term)) ??
    fallback;

  // Nothing written yet: no blocks, an untouched empty paragraph, or the
  // format's starting template as it was inserted.
  const isUnwritten = (slug) => {
    const blocks = select("core/block-editor").getBlocks();
    if (
      blocks.length === 0 ||
      (blocks.length === 1 && isUnmodifiedDefaultBlock(blocks[0]))
    ) {
      return true;
    }
    return (
      serialize(blocks) ===
      serialize(createBlocksFromInnerBlocksTemplate(formats[slug].template))
    );
  };

  // Marks the canvas styles this file adds, so a switch can take them out.
  const STYLES = "twilight-script-format";

  const applyFormat = (slug, fillIfUnwritten) => {
    const styles = (
      select("core/editor").getEditorSettings().styles ?? []
    ).filter((style) => style.source !== STYLES);
    if (formats[slug].css) {
      styles.push({ css: formats[slug].css, source: STYLES });
    }
    dispatch("core/editor").updateEditorSettings({
      allowedBlockTypes: formats[slug].blocks,
      styles,
    });
    if (fillIfUnwritten) {
      dispatch("core/block-editor").resetBlocks(
        createBlocksFromInnerBlocksTemplate(formats[slug].template),
      );
    }
  };

  const ChapterPicker = ({ chapter, onChange }) => {
    const chapters = useSelect((s) =>
      s("core").getEntityRecords("postType", "comic_chapter", {
        per_page: -1,
        status: ["publish", "future", "draft", "pending", "private"],
        orderby: "title",
        order: "asc",
        context: "edit",
        _fields: ["id", "title"],
      }),
    );

    return h(ComboboxControl, {
      __next40pxDefaultSize: true,
      label: __("Chapter", "twilight-of-steel-core"),
      help: __(
        "The comic chapter this script becomes.",
        "twilight-of-steel-core",
      ),
      value: chapter || null,
      options: (chapters ?? []).map((post) => ({
        value: post.id,
        label: post.title.raw || __("(no title)", "twilight-of-steel-core"),
      })),
      onChange: (value) => onChange(value ? Number(value) : 0),
    });
  };

  // The printable version shows what's saved, so unsaved changes are flagged.
  const PrintLink = () => {
    const { id, dirty } = useSelect((s) => ({
      id: s("core/editor").getCurrentPostId(),
      dirty: s("core/editor").isEditedPostDirty(),
    }));

    return h(
      "div",
      { className: "twilight-script-print" },
      h(
        Button,
        {
          __next40pxDefaultSize: true,
          variant: "secondary",
          href: printUrl + id,
          target: "_blank",
        },
        __("Print", "twilight-of-steel-core"),
      ),
      h(
        "p",
        { className: "twilight-script-print-help" },
        dirty
          ? __(
              "Save first: the printable version shows the script as last saved.",
              "twilight-of-steel-core",
            )
          : __(
              "Opens the script laid out for paper, without your notes.",
              "twilight-of-steel-core",
            ),
      ),
    );
  };

  const FormatPanel = () => {
    const { terms, chapter } = useSelect((s) => ({
      terms: s("core/editor").getEditedPostAttribute("script_format"),
      chapter:
        s("core/editor").getEditedPostAttribute("meta")?.script_chapter ?? 0,
    }));
    const { editPost } = useDispatch("core/editor");
    const [kept, setKept] = useState(false);
    const slug = formatOf(terms);

    const change = (next) => {
      const unwritten = isUnwritten(slug);
      editPost({ script_format: [formats[next].term] });
      applyFormat(next, unwritten);
      setKept(!unwritten);
    };

    return h(
      "div",
      { className: "twilight-script-format" },
      h(RadioControl, {
        label: __("Format", "twilight-of-steel-core"),
        hideLabelFromVision: true,
        selected: slug,
        options: Object.entries(formats).map(([value, format]) => ({
          value,
          label: format.label,
        })),
        onChange: change,
      }),
      kept &&
        h(
          Notice,
          {
            status: "info",
            isDismissible: true,
            onRemove: () => setKept(false),
          },
          __(
            "What's written stays as it is. New blocks come from the new format.",
            "twilight-of-steel-core",
          ),
        ),
      slug === "comic" &&
        h(ChapterPicker, {
          chapter,
          onChange: (id) => editPost({ meta: { script_chapter: id } }),
        }),
      h(PrintLink),
    );
  };

  // On opening, whether or not the panel is: a new script gets the default
  // format, and an empty one its format's template. The panel starts open.
  const ScriptFormat = () => {
    useEffect(() => {
      const editor = select("core/editor");
      const terms = editor.getEditedPostAttribute("script_format");
      const slug = formatOf(terms);
      if (!terms?.length) {
        dispatch("core/editor").editPost({
          script_format: [formats[slug].term],
        });
      }
      const blocks = select("core/block-editor").getBlocks();
      applyFormat(
        slug,
        blocks.length === 0 ||
          (blocks.length === 1 && isUnmodifiedDefaultBlock(blocks[0])),
      );
      if (!editor.isEditorPanelOpened(PANEL)) {
        dispatch("core/editor").toggleEditorPanelOpened(PANEL);
      }
    }, []);

    return h(
      PluginDocumentSettingPanel,
      { name: "format", title: __("Format", "twilight-of-steel-core") },
      h(FormatPanel),
    );
  };

  const PANEL = "twilight-script/format";
  dispatch("core/editor").removeEditorPanel("taxonomy-panel-script_format");
  registerPlugin("twilight-script", { render: ScriptFormat });
})();
