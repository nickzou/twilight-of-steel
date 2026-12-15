// Design System / Actions. The Button. Rendered by
// the site from views/storybook/ds-actions.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Actions",
  parameters: {
    server: { id: "ds-actions", params: { view: "storybook.ds-actions" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Actions: StoryObj = {};
