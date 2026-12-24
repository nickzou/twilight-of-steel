// Scene: a scene of a screenplay, holding its heading, action, dialogue and
// transitions in order. Like a comic page it stores nothing of its own: its
// number comes from where it sits, so moving a scene renumbers the rest.
//
// The screenplay's layout (heading, action, the dialogue's indents) is all
// in this block's stylesheet, so it reads as one page.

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
import { __, sprintf } from "@wordpress/i18n";
import metadata from "./block.json";
import "./editor.css";

// The parts of the block editor store used here.
type BlockEditorStore = {
  getBlockRootClientId: (clientId: string) => string | null;
  getBlockOrder: (rootClientId?: string | null) => string[];
  getBlockName: (clientId: string) => string | null;
  hasSelectedInnerBlock: (clientId: string, deep?: boolean) => boolean;
};

function Edit({ clientId, isSelected }: BlockEditProps<Record<string, never>>) {
  const { number, inside } = useSelect(
    (select) => {
      const editor = select(blockEditorStore) as unknown as BlockEditorStore;
      const scenes = editor
        .getBlockOrder(editor.getBlockRootClientId(clientId))
        .filter((id) => editor.getBlockName(id) === metadata.name);
      return {
        number: scenes.indexOf(clientId) + 1,
        inside: editor.hasSelectedInnerBlock(clientId, true),
      };
    },
    [clientId],
  );

  const blockProps = useBlockProps({ className: "scene" });
  const innerBlocksProps = useInnerBlocksProps(
    { className: "scene-body" },
    {
      template: [["twilight/scene-heading"], ["twilight/script-action"]],
      // Only while the scene is being worked on, as with a comic page.
      renderAppender:
        isSelected || inside ? InnerBlocks.ButtonBlockAppender : false,
    },
  );

  return (
    <section {...blockProps}>
      <span
        className="scene-number"
        title={sprintf(__("Scene %d", "twilight-of-steel-core"), number)}
      >
        {number}
      </span>
      <div {...innerBlocksProps} />
    </section>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Record<string, never>>, {
  edit: Edit,
  save: () => <InnerBlocks.Content />,
});
