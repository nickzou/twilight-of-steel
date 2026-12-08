// The theme's template parts, rendered on their own (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

type Part = { slug: string; tagName: string };

const meta: Meta<Part> = {
  title: "Theme/Parts",
  parameters: {
    server: {
      id: "core/template-part",
      // The page's own wrapper, which the theme styles its header and footer in.
      params: { parent: '<div class="wp-site-blocks"><!-- story --></div>' },
    },
    layout: "fullscreen",
  },
  argTypes: { slug: { control: false }, tagName: { control: false } },
};

export default meta;
type Story = StoryObj<Part>;

export const Header: Story = { args: { slug: "header", tagName: "header" } };

export const Footer: Story = { args: { slug: "footer", tagName: "footer" } };
