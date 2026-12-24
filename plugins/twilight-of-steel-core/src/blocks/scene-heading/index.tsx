// Scene heading: the slug line, INT. FLAGSHIP BRIDGE – NIGHT. Interior or
// exterior is picked in the sidebar (or by clicking it on the line); the
// location and time of day are typed. A heading with neither INT. nor EXT.
// is a secondary one, a new spot within the same scene (THE GALLEY).
//
// The parts are stored apart, so a printed script can list scenes by place.
// Styled in ../scene/editor.css.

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
import metadata from "./block.json";

type Place = "int" | "ext" | "int-ext" | "";

type Attributes = {
  place: Place;
  location: string;
  time: string;
};

const PLACES: { value: Place; label: string; mark: string }[] = [
  {
    value: "int",
    label: __("Interior", "twilight-of-steel-core"),
    mark: "INT.",
  },
  {
    value: "ext",
    label: __("Exterior", "twilight-of-steel-core"),
    mark: "EXT.",
  },
  {
    value: "int-ext",
    label: __("Interior and exterior", "twilight-of-steel-core"),
    mark: "INT./EXT.",
  },
  {
    value: "",
    label: __("Neither (a secondary heading)", "twilight-of-steel-core"),
    mark: "",
  },
];

function Edit({
  attributes,
  setAttributes,
  isSelected,
}: BlockEditProps<Attributes>) {
  const { place, location, time } = attributes;
  const index = Math.max(
    0,
    PLACES.findIndex((p) => p.value === place),
  );
  const { mark } = PLACES[index];
  const next = PLACES[(index + 1) % PLACES.length];

  return (
    <p {...useBlockProps({ className: "scene-heading" })}>
      <InspectorControls>
        <PanelBody title={__("Scene heading", "twilight-of-steel-core")}>
          <SelectControl
            __next40pxDefaultSize
            label={__("Inside or out", "twilight-of-steel-core")}
            value={place}
            options={PLACES.map(({ value, label }) => ({ value, label }))}
            onChange={(value) => setAttributes({ place: value as Place })}
          />
        </PanelBody>
      </InspectorControls>
      {(mark || isSelected) && (
        <button
          type="button"
          className={`scene-heading-place${mark ? "" : " is-empty"}`}
          title={next.label}
          aria-label={__("Inside or out", "twilight-of-steel-core")}
          onClick={() => setAttributes({ place: next.value })}
        >
          {mark || "–"}
        </button>
      )}
      <RichText
        tagName="span"
        className="scene-heading-location"
        aria-label={__("Location", "twilight-of-steel-core")}
        value={location}
        allowedFormats={[]}
        withoutInteractiveFormatting
        placeholder={__("Location", "twilight-of-steel-core")}
        onChange={(value: string) => setAttributes({ location: value })}
      />
      {(time || isSelected) && (
        <>
          <span className="scene-heading-dash"> – </span>
          <RichText
            tagName="span"
            className="scene-heading-time"
            aria-label={__("Time of day", "twilight-of-steel-core")}
            value={time}
            allowedFormats={[]}
            withoutInteractiveFormatting
            placeholder={__("Day", "twilight-of-steel-core")}
            onChange={(value: string) => setAttributes({ time: value })}
          />
        </>
      )}
    </p>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // Everything is in the attributes.
  save: () => null,
});
