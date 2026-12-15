// Post number: a post's place in publishing order as a log code, LOG-042.
// The number comes from the server (inc/post-numbers.php), which the editor
// reads from the post's REST field, so both show the same code. Where there's
// no post yet, as in a template, it shows LOG-### instead.

import { InspectorControls, useBlockProps } from "@wordpress/block-editor";
import { type BlockConfiguration, registerBlockType } from "@wordpress/blocks";
import { PanelBody, TextControl } from "@wordpress/components";
import { useSelect } from "@wordpress/data";
import { __ } from "@wordpress/i18n";
import metadata from "./block.json";

type Attributes = { prefix: string };
type Context = { postId?: number; postType?: string };

// The part of the core data store used here.
type CoreStore = {
  getEntityRecord: (
    kind: string,
    name: string,
    id: number,
  ) => { twilight_number?: number } | undefined;
};

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: ({ attributes, setAttributes, context }) => {
    const { postId, postType } = context as Context;
    const number = useSelect(
      (select) =>
        postId && postType === "post"
          ? (select("core") as CoreStore).getEntityRecord(
              "postType",
              "post",
              postId,
            )?.twilight_number
          : undefined,
      [postId, postType],
    );
    const code = number
      ? `${attributes.prefix}${String(number).padStart(3, "0")}`
      : `${attributes.prefix}###`;
    const blockProps = useBlockProps();

    return (
      <>
        <InspectorControls>
          <PanelBody title={__("Settings", "twilight-of-steel-core")}>
            <TextControl
              label={__("Prefix", "twilight-of-steel-core")}
              help={__(
                "Text before the number, such as LOG-.",
                "twilight-of-steel-core",
              )}
              value={attributes.prefix}
              onChange={(prefix) => setAttributes({ prefix })}
              __next40pxDefaultSize
            />
          </PanelBody>
        </InspectorControls>
        <span {...blockProps}>{code}</span>
      </>
    );
  },
  save: () => null,
});
