import type { Meta, StoryObj } from "@storybook/react-vite";
import FamilyLegend from "./FamilyLegend";

/**
 * The eight families and their colours. Clicking one zooms the map in on it and
 * names all of its genres. Clicking it again goes back.
 */
const meta = {
  title: "HUD/Family Legend",
  component: FamilyLegend,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Part of the bar along the bottom of the map. The active family's chip " +
          "is outlined in its colour and the rest are dimmed.",
      },
    },
  },
} satisfies Meta<typeof FamilyLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No filter applied — every family at full strength. */
export const Default: Story = {};

/** A family selected: "Bass music" is lit, the others dim. */
export const Filtered: Story = {
  parameters: { atlas: { familyFilter: "Bass music" } },
};
