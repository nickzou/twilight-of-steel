// Design System / Shadow. The glows, which only the Void (dark) theme has: none in Daylight. Rendered by
// the site from views/storybook/ds-shadow.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Shadow",
  parameters: {
    server: { id: "ds-shadow", params: { view: "storybook.ds-shadow" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Shadow: StoryObj = {};
