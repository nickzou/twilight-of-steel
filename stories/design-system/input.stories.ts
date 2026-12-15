// Design System / Inputs / Input: the Input, as on its card in the design
// system. Rendered by the site from views/storybook/ds-input.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Inputs/Input",
  parameters: {
    server: { id: "ds-input", params: { view: "storybook.ds-input" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Input: StoryObj = {};
