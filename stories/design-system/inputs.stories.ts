// Design System / Inputs. The Toggle and the Input. Rendered by
// the site from views/storybook/ds-inputs.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Inputs",
  parameters: {
    server: { id: "ds-inputs", params: { view: "storybook.ds-inputs" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Inputs: StoryObj = {};
