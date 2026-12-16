// WordPress's core blocks, with the design system applied (the theme's
// assets/css/blocks/ and theme.json): a sample of each block, one story per
// section of the block inserter. Rendered by the site from
// views/storybook/core-blocks.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

type Args = { section: "text" | "media" | "design" | "widgets" | "theme" };

const meta: Meta<Args> = {
  title: "Blocks/Core Blocks",
  parameters: {
    server: { id: "core-blocks", params: { view: "storybook.core-blocks" } },
    layout: "fullscreen",
  },
  argTypes: { section: { control: false } },
};

export default meta;
type Story = StoryObj<Args>;

export const Text: Story = { args: { section: "text" } };

export const Media: Story = { args: { section: "media" } };

export const Design: Story = { args: { section: "design" } };

export const Widgets: Story = { args: { section: "widgets" } };

/** The blocks templates are built from, showing a post with comments. */
export const Theme: Story = { args: { section: "theme" } };
