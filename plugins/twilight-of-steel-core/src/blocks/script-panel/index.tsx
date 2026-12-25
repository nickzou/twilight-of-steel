// Script panel: one panel of a comic script. Its description tells the artist
// what to draw (framing, setting, action), and its lettering (dialogue,
// captions, sound effects) follows as inner blocks, in the order a reader
// meets them. Every panel needs a description, so one without is marked.
// Like the page, its number comes from where it sits.

import {
  store as blockEditorStore,
  InnerBlocks,
  RichText,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { useSelect } from "@wordpress/data";
import { __, sprintf } from "@wordpress/i18n";
import metadata from "./block.json";
import "./editor.css";

type Attributes = {
  description: string;
};

// The parts of the block editor store used here.
type BlockEditorStore = {
  getBlockRootClientId: (clientId: string) => string | null;
  getBlockOrder: (rootClientId?: string | null) => string[];
  getBlockName: (clientId: string) => string | null;
  hasSelectedInnerBlock: (clientId: string, deep?: boolean) => boolean;
};

function Edit({
  clientId,
  attributes,
  setAttributes,
  isSelected,
}: BlockEditProps<Attributes>) {
  const { description } = attributes;
  const { number, inside } = useSelect(
    (select) => {
      const editor = select(blockEditorStore) as unknown as BlockEditorStore;
      return {
        // Counting panels only, so a note between them doesn't count.
        number:
          editor
            .getBlockOrder(editor.getBlockRootClientId(clientId))
            .filter((id) => editor.getBlockName(id) === metadata.name)
            .indexOf(clientId) + 1,
        inside: editor.hasSelectedInnerBlock(clientId, true),
      };
    },
    [clientId],
  );
  const undescribed = description.replace(/<[^>]*>/g, "").trim() === "";

  const blockProps = useBlockProps({
    className: `script-panel${undescribed ? " is-undescribed" : ""}`,
  });
  const innerBlocksProps = useInnerBlocksProps(
    { className: "script-panel-lettering" },
    // Only while the panel is being worked on, so a page of panels isn't a
    // column of add buttons.
    {
      renderAppender:
        isSelected || inside ? InnerBlocks.ButtonBlockAppender : false,
    },
  );

  return (
    <div {...blockProps}>
      <p
        className="script-panel-number"
        title={
          undescribed
            ? __("This panel has no description yet.", "twilight-of-steel-core")
            : undefined
        }
      >
        {sprintf(__("Panel %d", "twilight-of-steel-core"), number)}
      </p>
      <div className="script-panel-body">
        <RichText
          tagName="p"
          className="script-panel-description"
          aria-label={__("Panel description", "twilight-of-steel-core")}
          value={description}
          allowedFormats={["core/bold", "core/italic"]}
          placeholder={__(
            "What the artist draws: framing, setting, who's there and what they're doing.",
            "twilight-of-steel-core",
          )}
          onChange={(value: string) => setAttributes({ description: value })}
        />
        <div {...innerBlocksProps} />
      </div>
    </div>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // The description is an attribute; only the lettering is stored as markup.
  save: () => <InnerBlocks.Content />,
});
