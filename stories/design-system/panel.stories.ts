// Design System / Containers / Panel: the Panel, as on its card in the design
// system. Rendered by the site from views/storybook/ds-panel.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Containers/Panel",
  parameters: {
    server: { id: "ds-panel", params: { view: "storybook.ds-panel" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Panel: StoryObj = {};
