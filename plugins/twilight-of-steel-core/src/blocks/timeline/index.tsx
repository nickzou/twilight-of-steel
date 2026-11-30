// Timeline: a vertical list of events (timeline-event), in the order they're
// placed. Dates are free text in the world's own calendar ("Year 312, Third
// Age"), so nothing is parsed or sorted.

import {
  InnerBlocks,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
import { type BlockConfiguration, registerBlockType } from "@wordpress/blocks";
import metadata from "./block.json";
import "./style.css";

const TEMPLATE: [string][] = [
  ["twilight/timeline-event"],
  ["twilight/timeline-event"],
];

// block.json is read as plain JSON; the cast restores the block.json shape.
registerBlockType(metadata as BlockConfiguration, {
  edit: () => {
    const innerBlocksProps = useInnerBlocksProps(
      useBlockProps({ className: "timeline" }),
      {
        template: TEMPLATE,
        // A button after the last event, not the default empty-block
        // appender, which would read as another event.
        renderAppender: InnerBlocks.ButtonBlockAppender,
      },
    );
    return <ol {...innerBlocksProps} />;
  },
  save: () => {
    const innerBlocksProps = useInnerBlocksProps.save(
      useBlockProps.save({ className: "timeline" }),
    );
    return <ol {...innerBlocksProps} />;
  },
});
