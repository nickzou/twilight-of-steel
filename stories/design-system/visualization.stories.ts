// Design System / Visualization. The Radar, and the Timeline block. Rendered by
// the site from views/storybook/ds-visualization.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Visualization",
  parameters: {
    server: {
      id: "ds-visualization",
      params: { view: "storybook.ds-visualization" },
    },
    layout: "fullscreen",
  },
};

export default meta;

export const Visualization: StoryObj = {};
