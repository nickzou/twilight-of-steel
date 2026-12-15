// Design System / Telemetry / Gauge: the Gauge, as on its card in the design
// system. Rendered by the site from views/storybook/ds-gauge.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Telemetry/Gauge",
  parameters: {
    server: { id: "ds-gauge", params: { view: "storybook.ds-gauge" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Gauge: StoryObj = {};
