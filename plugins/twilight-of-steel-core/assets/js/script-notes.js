// The script editor's Notes panel: every writer's note in the script
// (src/blocks/script-note), in order, with where it sits (page and panel,
// scene, or chapter) and a row that jumps to it. For every format.
(() => {
  const { useDispatch, useSelect } = wp.data;
  const { PluginDocumentSettingPanel } = wp.editor;
  const { createElement: h, useMemo } = wp.element;
  const { __, sprintf } = wp.i18n;
  const { registerPlugin } = wp.plugins;

  const NOTE = "twilight/script-note";

  const plain = (html) =>
    String(html ?? "")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .trim();

  // Walks the script in order, keeping count of pages, panels and scenes
  // and the current chapter, so each note can say where it is.
  const notesOf = (blocks) => {
    const notes = [];
    const at = { page: 0, scene: 0, chapter: null };
    const add = (block, where) =>
      notes.push({
        id: block.clientId,
        text: plain(block.attributes.text),
        where,
      });

    for (const block of blocks) {
      if (block.name === NOTE) {
        add(
          block,
          at.chapter !== null
            ? at.chapter || __("An untitled chapter", "twilight-of-steel-core")
            : at.page
              ? sprintf(__("After page %d", "twilight-of-steel-core"), at.page)
              : at.scene
                ? sprintf(
                    __("After scene %d", "twilight-of-steel-core"),
                    at.scene,
                  )
                : __("At the start", "twilight-of-steel-core"),
        );
      } else if (
        block.name === "core/heading" &&
        (block.attributes.level ?? 2) === 2
      ) {
        at.chapter = plain(block.attributes.content);
      } else if (block.name === "twilight/script-page") {
        at.page += 1;
        let panel = 0;
        for (const inner of block.innerBlocks) {
          if (inner.name === "twilight/script-panel") {
            panel += 1;
            for (const letter of inner.innerBlocks) {
              if (letter.name === NOTE) {
                add(
                  letter,
                  sprintf(
                    __("Page %1$d, panel %2$d", "twilight-of-steel-core"),
                    at.page,
                    panel,
                  ),
                );
              }
            }
          } else if (inner.name === NOTE) {
            add(
              inner,
              panel
                ? sprintf(
                    __("Page %1$d, after panel %2$d", "twilight-of-steel-core"),
                    at.page,
                    panel,
                  )
                : sprintf(__("Page %d", "twilight-of-steel-core"), at.page),
            );
          }
        }
      } else if (block.name === "twilight/scene") {
        at.scene += 1;
        for (const inner of block.innerBlocks) {
          if (inner.name === NOTE) {
            add(
              inner,
              sprintf(__("Scene %d", "twilight-of-steel-core"), at.scene),
            );
          }
        }
      }
    }
    return notes;
  };

  const ScriptNotes = () => {
    const blocks = useSelect((s) => s("core/block-editor").getBlocks(), []);
    const { selectBlock } = useDispatch("core/block-editor");
    const notes = useMemo(() => notesOf(blocks), [blocks]);

    return h(
      PluginDocumentSettingPanel,
      {
        name: "notes",
        title: notes.length
          ? sprintf(__("Notes (%d)", "twilight-of-steel-core"), notes.length)
          : __("Notes", "twilight-of-steel-core"),
      },
      notes.length === 0
        ? h(
            "p",
            { className: "twilight-script-notes-empty" },
            __(
              "No notes yet. Add a Note block where one applies; it stays out of counts and the printed script.",
              "twilight-of-steel-core",
            ),
          )
        : h(
            "ol",
            { className: "twilight-script-notes" },
            notes.map((note) =>
              h(
                "li",
                { key: note.id },
                h(
                  "button",
                  {
                    type: "button",
                    className: "twilight-script-note",
                    onClick: () => selectBlock(note.id, 0),
                  },
                  h(
                    "span",
                    { className: "twilight-script-note-where" },
                    note.where,
                  ),
                  h(
                    "span",
                    { className: "twilight-script-note-text" },
                    note.text || __("(empty note)", "twilight-of-steel-core"),
                  ),
                ),
              ),
            ),
          ),
    );
  };

  registerPlugin("twilight-script-notes", { render: ScriptNotes });
})();
