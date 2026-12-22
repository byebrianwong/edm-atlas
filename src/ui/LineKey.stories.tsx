import type { Meta, StoryObj } from "@storybook/react-vite";
import LineKey from "./LineKey";

/** Explains the line styles on the map. Only shown while a genre is open. */
const meta = {
  title: "HUD/Line Key",
  component: LineKey,
  parameters: { layout: "fullscreen", atlas: { selectedId: "house" } },
} satisfies Meta<typeof LineKey>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
