// Design System / Containers. The Panel. Rendered by
// the site from views/storybook/ds-containers.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Containers",
  parameters: {
    server: {
      id: "ds-containers",
      params: { view: "storybook.ds-containers" },
    },
    layout: "fullscreen",
  },
};

export default meta;

export const Containers: StoryObj = {};
