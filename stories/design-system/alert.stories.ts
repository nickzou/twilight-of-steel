// Design System / Status / Alert: the Alert, as on its card in the design
// system. Rendered by the site from views/storybook/ds-alert.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Status/Alert",
  parameters: {
    server: { id: "ds-alert", params: { view: "storybook.ds-alert" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Alert: StoryObj = {};
