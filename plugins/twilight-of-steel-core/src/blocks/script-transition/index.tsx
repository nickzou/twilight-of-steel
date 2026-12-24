// Transition: how one scene gives way to the next, set at the right margin.
// Picked from the usual few in the sidebar. Styled in ../scene/editor.css.

import { InspectorControls, useBlockProps } from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { PanelBody, SelectControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import metadata from "./block.json";

type Transition =
  | "cut"
  | "dissolve"
  | "smash"
  | "match"
  | "fade-out"
  | "fade-black";

type Attributes = { transition: Transition };

// What the script says, in the sidebar and on the line.
const TRANSITIONS: { value: Transition; text: string }[] = [
  { value: "cut", text: __("CUT TO:", "twilight-of-steel-core") },
  { value: "dissolve", text: __("DISSOLVE TO:", "twilight-of-steel-core") },
  { value: "smash", text: __("SMASH CUT TO:", "twilight-of-steel-core") },
  { value: "match", text: __("MATCH CUT TO:", "twilight-of-steel-core") },
  { value: "fade-out", text: __("FADE OUT.", "twilight-of-steel-core") },
  {
    value: "fade-black",
    text: __("FADE TO BLACK.", "twilight-of-steel-core"),
  },
];

function Edit({ attributes, setAttributes }: BlockEditProps<Attributes>) {
  const { transition } = attributes;
  const { text } =
    TRANSITIONS.find((t) => t.value === transition) ?? TRANSITIONS[0];

  return (
    <p {...useBlockProps({ className: "script-transition" })}>
      <InspectorControls>
        <PanelBody title={__("Transition", "twilight-of-steel-core")}>
          <SelectControl
            __next40pxDefaultSize
            label={__("Transition", "twilight-of-steel-core")}
            hideLabelFromVision
            value={transition}
            options={TRANSITIONS.map(({ value, text: label }) => ({
              value,
              label,
            }))}
            onChange={(value) =>
              setAttributes({ transition: value as Transition })
            }
          />
        </PanelBody>
      </InspectorControls>
      {text}
    </p>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // Everything is in the attributes.
  save: () => null,
});
