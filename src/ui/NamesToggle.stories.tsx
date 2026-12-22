import type { Meta, StoryObj } from "@storybook/react-vite";
import NamesToggle from "./NamesToggle";

/**
 * Chooses which names the map shows: the main genre of each family, or all 31.
 * There is no option to hide names.
 */
const meta = {
  title: "HUD/Names Toggle",
  component: NamesToggle,
  parameters: { layout: "centered" },
} satisfies Meta<typeof NamesToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CoreGenres: Story = {
  parameters: { atlas: { labelMode: "core" } },
};

export const AllGenres: Story = {
  parameters: { atlas: { labelMode: "all" } },
};
