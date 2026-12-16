// Copies browser dependencies from node_modules into the theme and the core
// plugin, where they're committed and shipped as is (the Docker image's Node
// stage only builds blocks, and skips this). Runs as pnpm's postinstall; CI
// fails if the committed copies don't match package.json.
import { copyFileSync, mkdirSync } from "node:fs";

const theme = "twilight-of-steel/assets";
const plugin = "plugins/twilight-of-steel-core/assets";

mkdirSync(`${theme}/js/vendor`, { recursive: true });
copyFileSync(
  "node_modules/alpinejs/dist/cdn.min.js",
  `${theme}/js/vendor/alpine.min.js`,
);

// The design system's two faces (theme.json): Chakra Petch for display and
// text at the three weights it uses, and JetBrains Mono, variable in weight,
// for every number, code and label. Latin and Latin Extended.
mkdirSync(`${theme}/fonts`, { recursive: true });
for (const subset of ["latin", "latin-ext"]) {
  for (const weight of [400, 500, 600]) {
    copyFileSync(
      `node_modules/@fontsource/chakra-petch/files/chakra-petch-${subset}-${weight}-normal.woff2`,
      `${theme}/fonts/chakra-petch-${subset}-${weight}-normal.woff2`,
    );
  }
  copyFileSync(
    `node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-${subset}-wght-normal.woff2`,
    `${theme}/fonts/jetbrains-mono-${subset}-wght-normal.woff2`,
  );
}
copyFileSync(
  "node_modules/@fontsource/chakra-petch/LICENSE",
  `${theme}/fonts/chakra-petch-LICENSE.txt`,
);
copyFileSync(
  "node_modules/@fontsource-variable/jetbrains-mono/LICENSE",
  `${theme}/fonts/jetbrains-mono-LICENSE.txt`,
);

// comical-js, for drawing speech bubbles in the editor. Loaded as its own
// script, not bundled into the Panel block: see inc/comic-blocks.php.
mkdirSync(`${plugin}/js/vendor`, { recursive: true });
copyFileSync(
  "node_modules/comicaljs/dist/index.js",
  `${plugin}/js/vendor/comical.js`,
);
copyFileSync(
  "node_modules/comicaljs/LICENSE.md",
  `${plugin}/js/vendor/comical-LICENSE.md`,
);
