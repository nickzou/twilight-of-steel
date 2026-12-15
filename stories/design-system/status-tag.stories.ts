// Design System / Status / StatusTag: the StatusTag, as on its card in the design
// system. Rendered by the site from views/storybook/ds-status-tag.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Status/StatusTag",
  parameters: {
    server: {
      id: "ds-status-tag",
      params: { view: "storybook.ds-status-tag" },
    },
    layout: "fullscreen",
  },
};

export default meta;

export const StatusTag: StoryObj = {};
