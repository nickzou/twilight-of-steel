// Whole pages of the site, as a visitor gets them: the local site's sample
// content (`wp twilight seed`) in the theme's templates. See
// .storybook/preview.ts. Use the toolbar's viewport menu for phone sizes.

import type { Meta, StoryObj } from "@storybook/server-webpack5";

const meta: Meta = {
  title: "Theme/Pages",
  parameters: { server: { id: "page" }, layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

const page = (path: string): Story => ({
  parameters: { server: { params: { page: path } } },
});

export const Home = page("/");
export const CodexEntry = page("/codex/aldric-vane/");
export const CodexPlace = page("/codex/the-northern-reaches/");
export const Codex = page("/codex/");
export const BlogPost = page("/welcome-to-twilight-of-steel/");
export const Comics = page("/comics/");
export const ComicChapter = page(
  "/comics/twilight-of-steel/volume-1/the-pass/",
);
