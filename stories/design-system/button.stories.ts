// Design System / Actions / Button: the Button, as on its card in the design
// system. Rendered by the site from views/storybook/ds-button.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Actions/Button",
  parameters: {
    server: { id: "ds-button", params: { view: "storybook.ds-button" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Button: StoryObj = {};
