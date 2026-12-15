// Design System / Type. The two faces, and the type styles at each of theme.json's sizes. Rendered by
// the site from views/storybook/ds-type.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Type",
  parameters: {
    server: { id: "ds-type", params: { view: "storybook.ds-type" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Type: StoryObj = {};
