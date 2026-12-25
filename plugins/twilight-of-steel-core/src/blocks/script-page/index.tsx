// Script page: a page of a comic script, holding its panels in reading
// order. Nothing about the page is stored. Its number and panel count come
// from where it sits, so moving or deleting a page renumbers the rest.
//
// Printed comics open on a right-hand page, so even pages sit on the left
// and are the ones a reader turns the page to reach: the place for a reveal.
// The header marks them.

import {
  store as blockEditorStore,
  InnerBlocks,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { useSelect } from "@wordpress/data";
import { __, _n, sprintf } from "@wordpress/i18n";
import metadata from "./block.json";
import "./editor.css";

// Past this many panels a page gets crowded.
const MOST_PANELS = 6;

// The parts of the block editor store used here.
type BlockEditorStore = {
  getBlockRootClientId: (clientId: string) => string | null;
  getBlockOrder: (rootClientId?: string | null) => string[];
  getBlockName: (clientId: string) => string | null;
  hasSelectedInnerBlock: (clientId: string, deep?: boolean) => boolean;
};

function Edit({ clientId, isSelected }: BlockEditProps<Record<string, never>>) {
  const { number, panels, inside } = useSelect(
    (select) => {
      const editor = select(blockEditorStore) as unknown as BlockEditorStore;
      const pages = editor
        .getBlockOrder(editor.getBlockRootClientId(clientId))
        .filter((id) => editor.getBlockName(id) === metadata.name);
      return {
        number: pages.indexOf(clientId) + 1,
        // Panels only: notes on the page don't count.
        panels: editor
          .getBlockOrder(clientId)
          .filter((id) => editor.getBlockName(id) === "twilight/script-panel")
          .length,
        inside: editor.hasSelectedInnerBlock(clientId, true),
      };
    },
    [clientId],
  );
  const turn = number % 2 === 0;
  const crowded = panels > MOST_PANELS;

  const blockProps = useBlockProps({ className: "script-page" });
  const innerBlocksProps = useInnerBlocksProps(
    { className: "script-page-panels" },
    {
      template: [["twilight/script-panel"]],
      // Only while the page is being worked on, as with a panel's lettering.
      renderAppender:
        isSelected || inside ? InnerBlocks.ButtonBlockAppender : false,
    },
  );

  return (
    <section {...blockProps}>
      <header className="script-page-head">
        <h2 className="script-page-title">
          {sprintf(__("Page %d", "twilight-of-steel-core"), number)}
        </h2>
        <span
          className={`script-page-count${crowded ? " is-crowded" : ""}`}
          title={
            crowded
              ? sprintf(
                  __(
                    "More than %d panels can crowd a page.",
                    "twilight-of-steel-core",
                  ),
                  MOST_PANELS,
                )
              : undefined
          }
        >
          {sprintf(
            _n("%d panel", "%d panels", panels, "twilight-of-steel-core"),
            panels,
          )}
        </span>
        {turn && (
          <span
            className="script-page-turn"
            title={__(
              "A left-hand page: readers turn the page to reach it, so a reveal lands here.",
              "twilight-of-steel-core",
            )}
          >
            {__("Page turn", "twilight-of-steel-core")}
          </span>
        )}
      </header>
      <div {...innerBlocksProps} />
    </section>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Record<string, never>>, {
  edit: Edit,
  // Only the panels are stored. A script isn't shown on the site, so nothing
  // else is needed.
  save: () => <InnerBlocks.Content />,
});
