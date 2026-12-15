// Design System / Chamfer. The cut corners: small for controls, medium for panels, large for heroes. Rendered by
// the site from views/storybook/ds-chamfer.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Chamfer",
  parameters: {
    server: { id: "ds-chamfer", params: { view: "storybook.ds-chamfer" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Chamfer: StoryObj = {};
