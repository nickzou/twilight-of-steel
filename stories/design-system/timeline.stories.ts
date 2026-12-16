// Design System / Visualization / Timeline: the Timeline, as the Timeline block draws it, as on its card in the design
// system. Rendered by the site from views/storybook/ds-timeline.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Visualization/Timeline",
  parameters: {
    server: { id: "ds-timeline", params: { view: "storybook.ds-timeline" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Timeline: StoryObj = {};
