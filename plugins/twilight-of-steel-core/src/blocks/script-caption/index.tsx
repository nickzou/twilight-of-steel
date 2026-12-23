// Caption: a caption box in a comic panel. Narration, the panel's place and
// time, or an editor's note, chosen in the sidebar. Numbered with the rest of
// the page's lettering (../script-panel/lettering.ts), and styled with it
// (../script-panel/editor.css).

import {
  InspectorControls,
  RichText,
  useBlockProps,
} from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { PanelBody, SelectControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { useLettering } from "../script-panel/lettering";
import metadata from "./block.json";

type Kind = "narration" | "setting" | "editorial";

type Attributes = {
  text: string;
  kind: Kind;
};

const KINDS: { value: Kind; label: string; heading: string }[] = [
  {
    value: "narration",
    label: __("Narration", "twilight-of-steel-core"),
    heading: __("Caption", "twilight-of-steel-core"),
  },
  {
    value: "setting",
    label: __("Place and time", "twilight-of-steel-core"),
    heading: __("Caption (setting)", "twilight-of-steel-core"),
  },
  {
    value: "editorial",
    label: __("Editor's note", "twilight-of-steel-core"),
    heading: __("Editor's note", "twilight-of-steel-core"),
  },
];

function Edit({
  clientId,
  attributes,
  setAttributes,
}: BlockEditProps<Attributes>) {
  const { text, kind } = attributes;
  const { number } = useLettering(clientId);
  const heading = (KINDS.find((k) => k.value === kind) ?? KINDS[0]).heading;

  return (
    <div {...useBlockProps({ className: "script-letter script-caption" })}>
      <InspectorControls>
        <PanelBody title={__("Caption", "twilight-of-steel-core")}>
          <SelectControl
            __next40pxDefaultSize
            label={__("Kind", "twilight-of-steel-core")}
            value={kind}
            options={KINDS.map(({ value, label }) => ({ value, label }))}
            onChange={(value) => setAttributes({ kind: value as Kind })}
          />
        </PanelBody>
      </InspectorControls>
      <span className="script-letter-number">{number || ""}</span>
      <p className="script-letter-label">{heading}:</p>
      <RichText
        tagName="p"
        className="script-letter-text"
        aria-label={__("Caption text", "twilight-of-steel-core")}
        value={text}
        allowedFormats={["core/bold", "core/italic"]}
        placeholder={
          kind === "setting"
            ? __(
                "Where and when, e.g. Day 212 of the siege.",
                "twilight-of-steel-core",
              )
            : __("Caption text", "twilight-of-steel-core")
        }
        onChange={(value: string) => setAttributes({ text: value })}
      />
    </div>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // Everything is in the attributes.
  save: () => null,
});
