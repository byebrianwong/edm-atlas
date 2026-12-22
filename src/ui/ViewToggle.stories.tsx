import type { Meta, StoryObj } from "@storybook/react-vite";
import ViewToggle from "./ViewToggle";

/**
 * Switches between the three looks of the map (Galaxy, Sequencer, Timeline) and
 * the plain list. Without WebGL the three looks are disabled and only the list
 * works.
 */
const meta = {
  title: "HUD/View Toggle",
  component: ViewToggle,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Reads and sets `store.view`. The choice is saved in the browser, and " +
          "`?look=galaxy`, `?look=sequencer`, `?look=timeline` or `?look=list` in " +
          "the address opens that one directly.",
      },
    },
  },
} satisfies Meta<typeof ViewToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default look. */
export const GalaxyActive: Story = {
  parameters: { atlas: { view: "galaxy" } },
};

export const TimelineActive: Story = {
  parameters: { atlas: { view: "timeline" } },
};

/** The list view is active. */
export const ListActive: Story = {
  parameters: { atlas: { view: "list" } },
};

/** No WebGL: the three map looks are disabled. */
export const WebGLUnavailable: Story = {
  parameters: { atlas: { view: "list", webglOk: false } },
};
