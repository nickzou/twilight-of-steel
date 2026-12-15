// Design System / Telemetry. The Readout and the Gauge. Rendered by
// the site from views/storybook/ds-telemetry.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Telemetry",
  parameters: {
    server: { id: "ds-telemetry", params: { view: "storybook.ds-telemetry" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Telemetry: StoryObj = {};
