// Dialogue: one line, shared by comic scripts and screenplays. Who speaks,
// how (the delivery, chosen in the sidebar) and what they say.
//
// In a comic panel it reads as the letterer expects: its lettering number,
// then "VOSS (OFF):" and the line, warning when a balloon runs long. In a
// screenplay scene it's a centred character cue, an optional parenthetical
// and the line beneath. Each setting offers its own deliveries.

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
import { __, sprintf } from "@wordpress/i18n";
import {
  MOST_WORDS,
  type Setting,
  useLettering,
  wordCount,
} from "../script-panel/lettering";
import metadata from "./block.json";
import "./editor.css";

type Delivery =
  | ""
  | "off"
  | "whisper"
  | "thought"
  | "electronic"
  | "burst"
  | "vo";

type Attributes = {
  speaker: string;
  text: string;
  delivery: Delivery;
  parenthetical: string;
};

// Each setting's deliveries: the sidebar's label, and the mark after the
// speaker's name.
const DELIVERIES: Record<
  Exclude<Setting, null>,
  { value: Delivery; label: string; mark: string }[]
> = {
  panel: [
    { value: "", label: __("Speech", "twilight-of-steel-core"), mark: "" },
    {
      value: "off",
      label: __("Off-panel", "twilight-of-steel-core"),
      mark: "OFF",
    },
    {
      value: "whisper",
      label: __("Whisper", "twilight-of-steel-core"),
      mark: "WHISPER",
    },
    {
      value: "thought",
      label: __("Thought", "twilight-of-steel-core"),
      mark: "THOUGHT",
    },
    {
      value: "electronic",
      label: __("Electronic (radio, screen)", "twilight-of-steel-core"),
      mark: "ELEC",
    },
    {
      value: "burst",
      label: __("Shout", "twilight-of-steel-core"),
      mark: "BURST",
    },
  ],
  scene: [
    { value: "", label: __("Speech", "twilight-of-steel-core"), mark: "" },
    {
      value: "off",
      label: __("Off-screen", "twilight-of-steel-core"),
      mark: "O.S.",
    },
    {
      value: "vo",
      label: __("Voice-over", "twilight-of-steel-core"),
      mark: "V.O.",
    },
  ],
};

function Edit({
  clientId,
  attributes,
  setAttributes,
  isSelected,
}: BlockEditProps<Attributes>) {
  const { speaker, text, delivery, parenthetical } = attributes;
  const { setting, number } = useLettering(clientId);
  const deliveries = DELIVERIES[setting ?? "panel"];
  const mark = deliveries.find((d) => d.value === delivery)?.mark ?? "";
  const words = wordCount(text);
  const long = setting === "panel" && words > MOST_WORDS;

  const blockProps = useBlockProps({
    className: `script-letter script-dialogue${setting === "scene" ? " is-screenplay" : ""}`,
  });

  const cue = (
    <p className="script-letter-label">
      <RichText
        tagName="span"
        className="script-dialogue-speaker"
        aria-label={__("Speaker", "twilight-of-steel-core")}
        value={speaker}
        allowedFormats={[]}
        withoutInteractiveFormatting
        placeholder={__("Speaker", "twilight-of-steel-core")}
        onChange={(value: string) => setAttributes({ speaker: value })}
      />
      {mark && <span className="script-dialogue-mark"> ({mark})</span>}
      {setting !== "scene" && ":"}
    </p>
  );

  const line = (
    <RichText
      tagName="p"
      className="script-letter-text"
      aria-label={__("Line", "twilight-of-steel-core")}
      value={text}
      allowedFormats={["core/bold", "core/italic"]}
      placeholder={__("What they say", "twilight-of-steel-core")}
      onChange={(value: string) => setAttributes({ text: value })}
    />
  );

  return (
    <div {...blockProps}>
      <InspectorControls>
        <PanelBody title={__("Delivery", "twilight-of-steel-core")}>
          <SelectControl
            __next40pxDefaultSize
            label={__("How it's said", "twilight-of-steel-core")}
            value={mark ? delivery : ""}
            options={deliveries.map(({ value, label }) => ({ value, label }))}
            onChange={(value) => setAttributes({ delivery: value as Delivery })}
          />
        </PanelBody>
      </InspectorControls>
      {setting === "scene" ? (
        <>
          {cue}
          {(isSelected || parenthetical) && (
            <RichText
              tagName="p"
              className="script-dialogue-parenthetical"
              aria-label={__("Parenthetical", "twilight-of-steel-core")}
              value={parenthetical}
              allowedFormats={[]}
              placeholder={__(
                "(how it's said, optional)",
                "twilight-of-steel-core",
              )}
              onChange={(value: string) =>
                setAttributes({ parenthetical: value })
              }
            />
          )}
          {line}
        </>
      ) : (
        <>
          <span className="script-letter-number">{number || ""}</span>
          {cue}
          {line}
          {long && (
            <span
              className="script-letter-warning"
              title={sprintf(
                __(
                  "Balloons over %d words crowd the art. Split it, or cut it down.",
                  "twilight-of-steel-core",
                ),
                MOST_WORDS,
              )}
            >
              {sprintf(__("%d words", "twilight-of-steel-core"), words)}
            </span>
          )}
        </>
      )}
    </div>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // Everything is in the attributes.
  save: () => null,
});
