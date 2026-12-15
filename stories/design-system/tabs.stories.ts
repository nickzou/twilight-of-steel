// Design System / Navigation / Tabs: Tabs, as on its card in the design
// system. Rendered by the site from views/storybook/ds-tabs.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Navigation/Tabs",
  parameters: {
    server: { id: "ds-tabs", params: { view: "storybook.ds-tabs" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Tabs: StoryObj = {};
