// Panel block stories: args are its attributes (block.json). The artwork is
// the newest image in the local site's media library (`wp twilight seed`
// draws some). See .storybook/preview.ts.
//
// Bubble outlines are drawn by comical-js in the editor and saved with the
// block, so changing a bubble's text or position here moves the text but not
// its outline.

import type { Meta, StoryObj } from "@storybook/server-webpack5";
import outline from "../../../seed/speech-bubble.svg?raw";

type Panel = {
  aspectRatio: string;
  alt: string;
  focalPoint: { x: number; y: number };
  bubbles: unknown[];
  outlines: string;
};

// The bubble seed/speech-bubble.svg outlines, in a 4/3 panel.
const speech = {
  id: "story001",
  text: "We hold the line <strong>here</strong>.",
  x: 311,
  y: 112,
  width: 280,
  size: 28,
  spec: { version: "1.0", style: "speech", level: 1, tails: [] },
};

const meta: Meta<Panel> = {
  title: "Blocks/Panel",
  parameters: {
    server: { id: "twilight/panel", params: { sampleImage: true } },
  },
  args: {
    aspectRatio: "4/3",
    alt: "",
    focalPoint: { x: 0.5, y: 0.5 },
    bubbles: [],
    outlines: "",
  },
  argTypes: {
    aspectRatio: {
      control: "select",
      options: ["4/3", "16/9", "1/1", "3/4", "21/9"],
    },
    alt: { control: "text" },
    focalPoint: { control: "object" },
    bubbles: { control: "object" },
    outlines: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<Panel>;

export const Artwork: Story = {};

export const SpeechBubble: Story = {
  args: { bubbles: [speech], outlines: outline },
};

export const Tall: Story = { args: { aspectRatio: "3/4" } };

export const Empty: Story = {
  parameters: { server: { params: { sampleImage: false } } },
};
