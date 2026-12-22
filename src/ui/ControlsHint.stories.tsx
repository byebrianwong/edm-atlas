import type { Meta, StoryObj } from "@storybook/react-vite";
import ControlsHint from "./ControlsHint";

/**
 * A reminder of the mouse controls, bottom right. It shows after the intro is
 * closed and while no genre is open. It is hidden on touch screens and on windows
 * narrower than 1320px.
 */
const meta = {
  title: "HUD/Controls Hint",
  component: ControlsHint,
  parameters: {
    layout: "fullscreen",
    atlas: { introSeen: true, selectedId: null },
    // Chromatic captures at 1200px by default, where this is hidden.
    chromatic: { modes: { wide: { viewport: 1440 } } },
  },
} satisfies Meta<typeof ControlsHint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
