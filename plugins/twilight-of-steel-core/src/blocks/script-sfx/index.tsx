// Sound effect: the sound lettered onto the art, and an optional note to the
// letterer on how it should look ("big, jagged, breaking the panel border").
// Numbered with the rest of the page's lettering
// (../script-panel/lettering.ts), and styled with it
// (../script-panel/editor.css).

import { RichText, useBlockProps } from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { __ } from "@wordpress/i18n";
import { useLettering } from "../script-panel/lettering";
import metadata from "./block.json";

type Attributes = {
  text: string;
  note: string;
};

function Edit({
  clientId,
  attributes,
  setAttributes,
  isSelected,
}: BlockEditProps<Attributes>) {
  const { text, note } = attributes;
  const { number } = useLettering(clientId);

  return (
    <div {...useBlockProps({ className: "script-letter script-sfx" })}>
      <span className="script-letter-number">{number || ""}</span>
      <p className="script-letter-label">
        {__("SFX", "twilight-of-steel-core")}:
      </p>
      <div className="script-letter-text">
        <RichText
          tagName="p"
          className="script-sfx-sound"
          aria-label={__("Sound", "twilight-of-steel-core")}
          value={text}
          allowedFormats={[]}
          placeholder={__("KRRRMMM", "twilight-of-steel-core")}
          onChange={(value: string) => setAttributes({ text: value })}
        />
        {(isSelected || note) && (
          <RichText
            tagName="p"
            className="script-sfx-note"
            aria-label={__("Note to the letterer", "twilight-of-steel-core")}
            value={note}
            allowedFormats={[]}
            placeholder={__(
              "Note to the letterer, optional: how it should look",
              "twilight-of-steel-core",
            )}
            onChange={(value: string) => setAttributes({ note: value })}
          />
        )}
      </div>
    </div>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // Everything is in the attributes.
  save: () => null,
});
