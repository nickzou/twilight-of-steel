// Timeline event: a date and title typed in place, a description made of
// paragraphs, and optionally a Codex entry the title links to (chosen in the
// sidebar). Rendered in PHP (render.php), so the link follows the entry if
// its address changes.

import {
  InnerBlocks,
  InspectorControls,
  RichText,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
import {
  type BlockConfiguration,
  type BlockEditProps,
  registerBlockType,
} from "@wordpress/blocks";
import { ComboboxControl, PanelBody } from "@wordpress/components";
import { useSelect } from "@wordpress/data";
import { useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import metadata from "./block.json";

type Attributes = {
  date: string;
  title: string;
  entry?: number;
};

type Entry = { id: number; title: { rendered: string } };

// The parts of the core data store used here.
type CoreStore = {
  getEntityRecords: (
    kind: string,
    name: string,
    query: Record<string, unknown>,
  ) => Entry[] | null;
  getEntityRecord: (
    kind: string,
    name: string,
    id: number,
  ) => Entry | undefined;
};

const TEMPLATE: [string, Record<string, unknown>][] = [
  [
    "core/paragraph",
    { placeholder: __("Description (optional)", "twilight-of-steel-core") },
  ],
];

// Codex entries matching the search, plus the chosen one, which may not match.
function useEntryOptions(search: string, chosen?: number) {
  return useSelect(
    (select) => {
      const core = select("core") as CoreStore;
      const found =
        core.getEntityRecords("postType", "codex", {
          search,
          per_page: 20,
          status: "publish",
          _fields: "id,title",
        }) ?? [];
      const current = chosen
        ? core.getEntityRecord("postType", "codex", chosen)
        : undefined;
      const entries =
        current && !found.some((e) => e.id === current.id)
          ? [current, ...found]
          : found;
      return entries.map((e) => ({
        value: String(e.id),
        label: e.title.rendered || __("(no title)", "twilight-of-steel-core"),
      }));
    },
    [search, chosen],
  );
}

function Edit({ attributes, setAttributes }: BlockEditProps<Attributes>) {
  const { date, title, entry } = attributes;
  const [search, setSearch] = useState("");
  const options = useEntryOptions(search, entry);

  const blockProps = useBlockProps({ className: "timeline-event" });
  const descriptionProps = useInnerBlocksProps(
    { className: "timeline-description" },
    { template: TEMPLATE, renderAppender: InnerBlocks.DefaultBlockAppender },
  );

  return (
    <li {...blockProps}>
      <InspectorControls>
        <PanelBody title={__("Codex entry", "twilight-of-steel-core")}>
          <ComboboxControl
            __next40pxDefaultSize
            label={__("Title links to", "twilight-of-steel-core")}
            help={__("Optional.", "twilight-of-steel-core")}
            value={entry ? String(entry) : null}
            options={options}
            onFilterValueChange={setSearch}
            onChange={(value) =>
              setAttributes({ entry: value ? Number(value) : undefined })
            }
          />
        </PanelBody>
      </InspectorControls>
      <RichText
        tagName="p"
        className="timeline-date"
        value={date}
        allowedFormats={[]}
        placeholder={__(
          "Date, e.g. Year 312, Third Age",
          "twilight-of-steel-core",
        )}
        onChange={(value: string) => setAttributes({ date: value })}
      />
      <RichText
        tagName="h3"
        className={`timeline-title${entry ? " is-linked" : ""}`}
        value={title}
        allowedFormats={[]}
        placeholder={__(
          "Event (not shown until it has a title)",
          "twilight-of-steel-core",
        )}
        onChange={(value: string) => setAttributes({ title: value })}
      />
      <div {...descriptionProps} />
    </li>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration<Attributes>, {
  edit: Edit,
  // The description; render.php draws the rest.
  save: () => <InnerBlocks.Content />,
});
