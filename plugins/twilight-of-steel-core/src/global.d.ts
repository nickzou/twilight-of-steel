// Stylesheets imported from block code: webpack extracts them to CSS files.
declare module "*.css";

// `?raw` imports give a file's text, in stories (see webpackFinal in .storybook/main.ts).
declare module "*?raw" {
  const text: string;
  export default text;
}
