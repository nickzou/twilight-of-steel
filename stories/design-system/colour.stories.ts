// Design System / Colour. The palette: the design system's Daylight colours, as theme.json defines them. Rendered by
// the site from views/storybook/ds-colour.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Colour",
  parameters: {
    server: { id: "ds-colour", params: { view: "storybook.ds-colour" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Colour: StoryObj = {};
