// Event block stories: args are its attributes (block.json). Each renders
// inside a Timeline, as on the site. See .storybook/preview.ts.

import type { Meta, StoryObj } from "@storybook/server-webpack5";

type Event = { date: string; title: string; entry?: number };

const description = (text: string) =>
  `<!-- wp:paragraph --><p>${text}</p><!-- /wp:paragraph -->`;

const meta: Meta<Event> = {
  title: "Blocks/Timeline event",
  parameters: {
    server: {
      id: "twilight/timeline-event",
      params: {
        parent:
          '<!-- wp:twilight/timeline --><ol class="wp-block-twilight-timeline timeline"><!-- story --></ol><!-- /wp:twilight/timeline -->',
        inner: description(
          "The last steel foundries of the old empire fall silent, and the long dark begins.",
        ),
      },
    },
  },
  args: { date: "Year 312, Third Age", title: "The Fall of Kharos" },
  argTypes: {
    date: { control: "text" },
    title: { control: "text" },
    entry: {
      control: "number",
      description:
        "A Codex entry's post ID. The title links to it once it's published.",
    },
  },
};

export default meta;
type Story = StoryObj<Event>;

export const Dated: Story = {};

export const Undated: Story = { args: { date: "" } };

export const WithoutDescription: Story = {
  parameters: { server: { params: { inner: "" } } },
};

// Not shown on the site: an event needs a title.
export const Untitled: Story = { args: { title: "" } };
