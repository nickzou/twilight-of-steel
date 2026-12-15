// Design System / Inputs / Toggle: the Toggle, as on its card in the design
// system. Rendered by the site from views/storybook/ds-toggle.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Inputs/Toggle",
  parameters: {
    server: { id: "ds-toggle", params: { view: "storybook.ds-toggle" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Toggle: StoryObj = {};
