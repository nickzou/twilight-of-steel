// Every story is one block. Its args are the block's attributes; its
// parameters.server.id is the block's name; parameters.server.params may add
// inner blocks, a parent to render inside, or a sample image. They're posted
// as JSON to the site's preview endpoint, which answers with the rendered
// block and the styles it needs.

import type { Preview } from "@storybook/server-webpack5";

type Params = {
  /** Inner blocks, as block markup. */
  inner?: string;
  /** Markup around the block, with <!-- story --> where the block goes. */
  parent?: string;
  /** Use the newest image in the site's media library (Panel's `id`). */
  sampleImage?: boolean;
};

const preview: Preview = {
  parameters: {
    server: {
      url: "/wp-json/twilight/v1/preview",
      fetchStoryHtml: async (
        url: string,
        block: string,
        _params: unknown,
        context: {
          args: Record<string, unknown>;
          parameters: { server?: { params?: Params } };
        },
      ) => {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...context.parameters.server?.params,
            block,
            // The args as they are: the renderer's own request would send
            // objects (a panel's bubbles) flattened into query strings.
            attributes: context.args,
          }),
        });
        if (response.headers.get("Content-Type")?.includes("json")) {
          const error = await response.json();
          return `<pre>${error.message ?? response.statusText}</pre>`;
        }
        return response.text();
      },
    },
    a11y: { test: "todo" },
  },
};

export default preview;
