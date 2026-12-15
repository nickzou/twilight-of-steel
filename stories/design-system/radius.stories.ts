// Design System / Radius. Corners are square; round is only for true circles. Rendered by
// the site from views/storybook/ds-radius.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Radius",
  parameters: {
    server: { id: "ds-radius", params: { view: "storybook.ds-radius" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Radius: StoryObj = {};
