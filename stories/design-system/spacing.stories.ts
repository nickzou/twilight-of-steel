// Design System / Spacing. The 4px grid's steps, as theme.json's spacing presets. Rendered by
// the site from views/storybook/ds-spacing.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Spacing",
  parameters: {
    server: { id: "ds-spacing", params: { view: "storybook.ds-spacing" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Spacing: StoryObj = {};
