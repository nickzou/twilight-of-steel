// Design System / Navigation. Tabs. Rendered by
// the site from views/storybook/ds-navigation.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Navigation",
  parameters: {
    server: {
      id: "ds-navigation",
      params: { view: "storybook.ds-navigation" },
    },
    layout: "fullscreen",
  },
};

export default meta;

export const Navigation: StoryObj = {};
