// Design System / Telemetry / Readout: the Readout, as on its card in the design
// system. Rendered by the site from views/storybook/ds-readout.blade.php
// (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Design System/Telemetry/Readout",
  parameters: {
    server: { id: "ds-readout", params: { view: "storybook.ds-readout" } },
    layout: "fullscreen",
  },
};

export default meta;

export const Readout: StoryObj = {};
