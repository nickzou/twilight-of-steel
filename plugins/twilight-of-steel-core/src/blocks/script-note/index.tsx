// Note: a writer's note, kept in the script where it applies but not part
// of it. "Check his age here", "Artist: the mural from ch. 2". Notes go in
// any format and almost anywhere in it. They aren't lettering, so they take
// no lettering number, aren't in a novel's word count, and are left out of
// the printed script. The sidebar's Notes panel (assets/js/script-notes.js)
// lists them all.

import { RichText, useBlockProps } from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { __ } from "@wordpress/i18n";
import metadata from "./block.json";
import "./editor.css";

type Attributes = { text: string };

function Edit({ attributes, setAttributes }: BlockEditProps<Attributes>) {
  return (
    <aside {...useBlockProps({ className: "script-note" })}>
      <span className="script-note-label" aria-hidden="true">
        {__("Note", "twilight-of-steel-core")}
      </span>
      <RichText
        tagName="p"
        className="script-note-text"
        aria-label={__("Note", "twilight-of-steel-core")}
        value={attributes.text}
        allowedFormats={["core/bold", "core/italic", "core/link"]}
        placeholder={__(
          "A note to yourself or the artist",
          "twilight-of-steel-core",
        )}
        onChange={(value: string) => setAttributes({ text: value })}
      />
    </aside>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // Everything is in the attributes.
  save: () => null,
});
