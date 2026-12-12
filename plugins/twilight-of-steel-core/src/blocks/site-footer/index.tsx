// Site footer: a copyright line built from the year and the site's name and
// tagline (Settings › General), then a row of links, which is an ordinary
// Navigation block so it's edited as usual. Rendered in PHP (render.php).

import {
  InnerBlocks,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
import { type BlockConfiguration, registerBlockType } from "@wordpress/blocks";
import { useSelect } from "@wordpress/data";
import metadata from "./block.json";
import "./style.css";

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

// The links stay where they are; what's in them is editable.
const TEMPLATE: Template = [
  [
    "core/navigation",
    {
      overlayMenu: "never",
      ariaLabel: "Footer",
      lock: { move: true, remove: true },
    },
  ],
];

function Copyright() {
  const site = useSelect(
    (select) => (select("core") as CoreStore).getEntityRecord("root", "site"),
    [],
  );
  return (
    <p className="site-footer__copyright">
      © {new Date().getFullYear()} {site?.title}
      {site?.description && ` // ${site.description}`}
    </p>
  );
}

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration, {
  edit: () => {
    const blockProps = useBlockProps({ className: "site-footer" });
    const linksProps = useInnerBlocksProps(
      { className: "site-footer__links" },
      { template: TEMPLATE, renderAppender: false },
    );
    return (
      <div {...blockProps}>
        <Copyright />
        <div {...linksProps} />
      </div>
    );
  },
  save: () => <InnerBlocks.Content />,
});
