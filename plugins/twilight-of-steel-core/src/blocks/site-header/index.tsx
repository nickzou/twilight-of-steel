// Site header: the site's name and tagline (from Settings › General), then
// its menu and a button, which are ordinary Navigation and Buttons blocks so
// they're edited as usual. Rendered in PHP (render.php); on narrow screens
// view.ts folds the menu behind a Menu button.

import {
  InnerBlocks,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
import { type BlockConfiguration, registerBlockType } from "@wordpress/blocks";
import { useSelect } from "@wordpress/data";
import metadata from "./block.json";
import "./style.css";

// The menu and the button stay where they are; what's in them is editable.
const LOCKED = { lock: { move: true, remove: true } };
type Template = NonNullable<
  NonNullable<Parameters<typeof useInnerBlocksProps>[1]>["template"]
>;

// The part of the core data store used here.
type CoreStore = {
  getEntityRecord: (
    kind: string,
    name: string,
  ) => { title?: string; description?: string } | undefined;
};

const TEMPLATE: Template = [
  ["core/navigation", { overlayMenu: "never", ...LOCKED }],
  [
    "core/buttons",
    LOCKED,
    [["core/button", { text: "Subscribe", url: "/feed/" }]],
  ],
];

function Brand() {
  const site = useSelect(
    (select) => (select("core") as CoreStore).getEntityRecord("root", "site"),
    [],
  );
  const title = site?.title;
  const tagline = site?.description;
  return (
    <span className="site-header__brand">
      <span className="site-header__mark" aria-hidden="true">
        ◆
      </span>
      <span className="site-header__title">{title}</span>
      {tagline && <span className="site-header__label">{tagline}</span>}
    </span>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration, {
  edit: () => {
    const blockProps = useBlockProps({ className: "site-header" });
    const menuProps = useInnerBlocksProps(
      { className: "site-header__menu" },
      { template: TEMPLATE, renderAppender: false },
    );
    return (
      <div {...blockProps}>
        <Brand />
        <div {...menuProps} />
      </div>
    );
  },
  save: () => <InnerBlocks.Content />,
});
