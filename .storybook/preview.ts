// Three kinds of story, all rendered by the local WordPress:
//
// Block stories: parameters.server.id is a block's name and the args are its
// attributes; parameters.server.params may add inner blocks, a parent to
// render inside, or a sample image. They're posted as JSON to the site's
// preview endpoint, which answers with the rendered block and the styles it
// needs.
//
// View stories: parameters.server.params.view names a Blade view in the
// plugin's views/storybook/, which the same endpoint renders with the args
// as its data. For things that aren't blocks: the design system's sections
// (stories/design-system/), one story each, sorted in the design system's
// order (main.ts); and samples of WordPress's core blocks
// (stories/core-blocks.stories.ts).
//
// Page stories: parameters.server.params.page is a path on the site, such as
// /codex/ironhold/. The page is shown as a visitor gets it, through
// middleware.js's /site proxy.

import type { Preview } from "@storybook/server-webpack5";

type Params = {
  /** A page of the site to show, by its path. */
  page?: string;
  /**
   * A view from the plugin's views/storybook/, rendered with the args as its
   * data, for things that aren't blocks (the design system's sections).
   */
  view?: string;
  /** Inner blocks, as block markup. */
  inner?: string;
  /** Markup around the block, with <!-- story --> where the block goes. */
  parent?: string;
  /** Use the newest image in the site's media library (Panel's `id`). */
  sampleImage?: boolean;
};

type Context = {
  args: Record<string, unknown>;
  parameters: { server?: { params?: Params } };
};

const failure = (message: string) => `<pre>${message}</pre>`;

// A page story shows the page itself, in a frame filling the story, so it
// has its own <body> (WordPress puts the page's padding and classes there)
// and runs its own scripts. The frame is as wide as the story, so the
// toolbar's viewport sizes reach the page's own media queries.
async function fetchPage(path: string): Promise<string> {
  const response = await fetch(`/site${path}`, { method: "HEAD" });
  if (!response.ok) {
    return failure(`${response.status} ${response.statusText}: ${path}`);
  }
  return `<iframe src="/site${path}" title="${path}" style="display: block; width: 100%; height: 100vh; border: 0"></iframe>`;
}

const preview: Preview = {
  parameters: {
    server: {
      url: "/wp-json/twilight/v1/preview",
      fetchStoryHtml: async (
        url: string,
        block: string,
        _params: unknown,
        context: Context,
      ) => {
        const { page, ...params } = context.parameters.server?.params ?? {};
        if (page) {
          return fetchPage(page);
        }

        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...params,
            block,
            // The args as they are: the renderer's own request would send
            // objects (a panel's bubbles) flattened into query strings.
            attributes: context.args,
          }),
        });
        if (response.headers.get("Content-Type")?.includes("json")) {
          const error = await response.json();
          return failure(error.message ?? response.statusText);
        }
        return response.text();
      },
    },
    a11y: { test: "todo" },
  },
};

export default preview;
