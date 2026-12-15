// Design System / Status. The StatusTag and the Alert. Rendered by
// the site from views/storybook/ds-status.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Status",
  parameters: {
    server: { id: "ds-status", params: { view: "storybook.ds-status" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Status: StoryObj = {};
