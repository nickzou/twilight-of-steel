// The design system's icons, printed by twilight_icon() as a page gets them
// (plugins/twilight-of-steel-core/inc/icons.php). Block editor code draws the
// same ones with the Icon component (src/icons/Icon.tsx). See
// .storybook/preview.ts for how a story is rendered.

import type { Meta, StoryObj } from "@storybook/server-webpack5";
import icons from "../../plugins/twilight-of-steel-core/src/icons/icons.json";

type Args = {
  /** An icon by name; leave empty for all of them. */
  name: string;
  size: number;
  /** For an icon that stands alone: what it means, for screen readers. */
  label: string;
  /** A colour from the theme's palette: icons take the text colour. */
  color: string;
};

const meta: Meta<Args> = {
  title: "Design System/Icons/Icon",
  parameters: {
    server: { id: "icons", params: { view: "storybook.icons" } },
  },
  args: { name: "", size: 16, label: "", color: "ink" },
  argTypes: {
    name: { control: "select", options: ["", ...Object.keys(icons)] },
    size: { control: { type: "range", min: 12, max: 48, step: 4 } },
    label: { control: "text" },
    color: {
      control: "select",
      options: ["ink", "ink-muted", "cyan", "amber", "red", "green"],
    },
  },
};

export default meta;
type Story = StoryObj<Args>;

export const All: Story = {};

/** Large, as when an icon stands alone, so it needs a label. */
export const AllLarge: Story = { args: { size: 24 } };

export const Single: Story = {
  args: { name: "broadcast", size: 24, label: "RSS feed", color: "cyan" },
};
