// A novel draft's word count (inc/script-formats.php): the whole draft, then
// each chapter. A chapter runs from one level-2 heading to the next, and its
// row jumps to it. Headings aren't counted, only what's written under them,
// and nor are writer's notes.
//
// Counts are kept per block, so typing recounts only the paragraph that
// changed, however long the draft.
(() => {
  const { dispatch, select, useDispatch, useSelect } = wp.data;
  const { PluginDocumentSettingPanel } = wp.editor;
  const { createElement: h, useEffect, useMemo } = wp.element;
  const { __, _n, sprintf } = wp.i18n;
  const { registerPlugin } = wp.plugins;
  const { formats } = window.twilightScriptFormats;

  // A word is letters or digits, joined by an apostrophe or hyphen at most:
  // "don't" and "hold-family" are one each.
  const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
  const words = (html) =>
    String(html ?? "")
      .replace(/<[^>]*>/g, " ")
      .match(WORD)?.length ?? 0;

  // Keyed by the block's attributes, which are replaced whenever it's edited.
  const counted = new WeakMap();
  const countBlock = (block) => {
    let count = counted.get(block.attributes);
    if (count === undefined) {
      count =
        // Headings are titles, and notes aren't part of the draft.
        block.name === "core/heading" || block.name === "twilight/script-note"
          ? 0
          : words(block.attributes.content) + words(block.attributes.citation);
      counted.set(block.attributes, count);
    }
    return block.innerBlocks.reduce(
      (sum, inner) => sum + countBlock(inner),
      count,
    );
  };

  const isChapter = (block) =>
    block.name === "core/heading" && (block.attributes.level ?? 2) === 2;

  const plain = (html) =>
    String(html ?? "")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .trim();

  // The draft as chapters: what comes before the first heading, if anything,
  // then each heading and what follows it.
  const chaptersOf = (blocks) => {
    const chapters = [];
    let number = 0;
    let current = { id: null, title: "", words: 0 };
    for (const block of blocks) {
      if (isChapter(block)) {
        if (current.id || current.words) {
          chapters.push(current);
        }
        number += 1;
        current = {
          id: block.clientId,
          number,
          title: plain(block.attributes.content),
          words: 0,
        };
      } else {
        current.words += countBlock(block);
      }
    }
    if (current.id || current.words) {
      chapters.push(current);
    }
    return chapters;
  };

  const format = (n) => n.toLocaleString();

  const WordCount = () => {
    const blocks = useSelect((s) => s("core/block-editor").getBlocks(), []);
    const { selectBlock } = useDispatch("core/block-editor");
    const chapters = useMemo(() => chaptersOf(blocks), [blocks]);
    const total = chapters.reduce((sum, c) => sum + c.words, 0);

    return h(
      "div",
      { className: "twilight-word-count" },
      h(
        "p",
        { className: "twilight-word-count-total" },
        h("strong", null, format(total)),
        " ",
        _n("word", "words", total, "twilight-of-steel-core"),
      ),
      chapters.length > 0 &&
        h(
          "ol",
          { className: "twilight-word-count-chapters" },
          chapters.map((chapter) =>
            h(
              "li",
              { key: chapter.id ?? "before" },
              chapter.id
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "twilight-word-count-chapter",
                      onClick: () => selectBlock(chapter.id, 0),
                    },
                    h(
                      "span",
                      null,
                      chapter.title ||
                        sprintf(
                          __("Chapter %d (untitled)", "twilight-of-steel-core"),
                          chapter.number,
                        ),
                    ),
                    h(
                      "span",
                      { className: "twilight-word-count-number" },
                      format(chapter.words),
                    ),
                  )
                : h(
                    "span",
                    { className: "twilight-word-count-chapter" },
                    h(
                      "span",
                      null,
                      __("Before the first chapter", "twilight-of-steel-core"),
                    ),
                    h(
                      "span",
                      { className: "twilight-word-count-number" },
                      format(chapter.words),
                    ),
                  ),
            ),
          ),
        ),
    );
  };

  const PANEL = "twilight-novel-word-count/word-count";

  // Only for novel drafts; the panel goes when the format changes. It
  // starts open, as the Format panel does.
  const NovelWordCount = () => {
    const novel = useSelect(
      (s) =>
        (
          s("core/editor").getEditedPostAttribute("script_format") ?? []
        ).includes(formats.novel?.term),
      [],
    );
    useEffect(() => {
      if (novel && !select("core/editor").isEditorPanelOpened(PANEL)) {
        dispatch("core/editor").toggleEditorPanelOpened(PANEL);
      }
    }, [novel]);
    if (!novel) {
      return null;
    }
    return h(
      PluginDocumentSettingPanel,
      { name: "word-count", title: __("Word count", "twilight-of-steel-core") },
      h(WordCount),
    );
  };

  registerPlugin("twilight-novel-word-count", { render: NovelWordCount });
})();
