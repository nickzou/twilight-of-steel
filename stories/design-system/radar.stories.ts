// Design System / Visualization / Radar: the Radar, as on its card in the design
// system. Rendered by the site from views/storybook/ds-radar.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Visualization/Radar",
  parameters: {
    server: { id: "ds-radar", params: { view: "storybook.ds-radar" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Radar: StoryObj = {};
