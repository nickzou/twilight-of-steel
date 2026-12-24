// Action: what we see and hear, in the present tense. Enter starts a new
// Action block, and Backspace at the start of one joins it to the last, as
// with paragraphs. Styled in ../scene/editor.css.

import { RichText, useBlockProps } from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { __ } from "@wordpress/i18n";
import metadata from "./block.json";

type Attributes = { text: string };

// The editor also passes the merge and remove handlers paragraphs use;
// the block types don't list them.
type EditProps = BlockEditProps<Attributes> & {
  mergeBlocks: (forward: boolean) => void;
  onRemove: () => void;
};

function Edit(props: BlockEditProps<Attributes>) {
  const { attributes, setAttributes, mergeBlocks, onRemove } =
    props as EditProps;
  return (
    <RichText
      {...useBlockProps({ className: "script-action" })}
      tagName="p"
      identifier="text"
      aria-label={__("Action", "twilight-of-steel-core")}
      value={attributes.text}
      allowedFormats={["core/bold", "core/italic", "core/underline"]}
      placeholder={__("What we see and hear", "twilight-of-steel-core")}
      onChange={(value: string) => setAttributes({ text: value })}
      onMerge={mergeBlocks}
      onRemove={onRemove}
    />
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  merge: (a: Attributes, b: Attributes) => ({ text: a.text + b.text }),
  // Everything is in the attributes.
  save: () => null,
});
