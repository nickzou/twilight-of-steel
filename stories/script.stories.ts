// Scripts, printed: the seed's sample script in each format, laid out for
// paper as the printable version shows it on screen (inc/script-print.php).
// Writer's notes are left out. Rendered by the site from
// views/storybook/script-print.blade.php (see .storybook/preview.ts).

import type { Meta, StoryObj } from "@storybook/server-webpack5";

type Args = { format: "comic" | "screenplay" | "novel" };

const meta: Meta<Args> = {
  title: "Blocks/Script",
  parameters: {
    server: { id: "script-print", params: { view: "storybook.script-print" } },
    layout: "fullscreen",
  },
  argTypes: { format: { control: false } },
};

export default meta;
type Story = StoryObj<Args>;

/** A page per sheet, each panel's lettering numbered across the page. */
export const Comic: Story = { args: { format: "comic" } };

/** US Letter in the standard indents, scenes numbered in both margins. */
export const Screenplay: Story = { args: { format: "screenplay" } };

/** A double-spaced manuscript, each chapter on a new sheet. */
export const Novel: Story = { args: { format: "novel" } };
