// Storybook for the site's blocks, rendered by WordPress itself: each story
// sends a block's attributes to the local site, which renders the block with
// its real render.php and Blade view (plugins/twilight-of-steel-core/inc/storybook.php).
// So `pnpm storybook` needs the local site running: `docker compose up`.
// See preview.ts for how a story becomes a request, and middleware.js for
// how the site's URLs reach it.

import type { StorybookConfig } from "@storybook/server-webpack5";

const config: StorybookConfig = {
  framework: "@storybook/server-webpack5",
  stories: [
    "../plugins/twilight-of-steel-core/src/blocks/**/*.stories.ts",
    "../stories/**/*.stories.ts",
  ],
  // The design system's sections in its own order: the token sections, then
  // the component groups, each component in the order of its cards. Then the
  // blocks, WordPress's own first, in the inserter's order. The rest
  // alphabetically.
  storySorts: [
    {
      order: [
        "Design System",
        [
          "Colour",
          "Type",
          "Spacing",
          "Radius",
          "Chamfer",
          "Shadow",
          "Containers",
          ["Panel"],
          "Actions",
          ["Button"],
          "Telemetry",
          ["Readout", "Gauge"],
          "Status",
          ["StatusTag", "Alert"],
          "Inputs",
          ["Toggle", "Input"],
          "Navigation",
          ["Tabs"],
          "Visualization",
          ["Radar", "Timeline"],
          "Icons",
        ],
        "Blocks",
        ["Core Blocks", ["Text", "Media", "Design", "Widgets", "Theme"], "*"],
        "Theme",
      ],
    },
  ],
  // SWC compiles the TypeScript stories.
  addons: ["@storybook/addon-webpack5-compiler-swc", "@storybook/addon-a11y"],
  core: { disableTelemetry: true },
  webpackFinal: (webpack) => {
    // `import x from "./file.svg?raw"` gives a file's text, for markup a
    // story passes as an attribute (a panel's bubble outlines).
    for (const rule of webpack.module?.rules ?? []) {
      if (rule && typeof rule === "object" && !rule.resourceQuery) {
        rule.resourceQuery = { not: [/raw/] };
      }
    }
    webpack.module?.rules?.push({ resourceQuery: /raw/, type: "asset/source" });
    return webpack;
  },
};

export default config;
