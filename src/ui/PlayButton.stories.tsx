import type { Meta, StoryObj } from "@storybook/react-vite";
import PlayButton from "./PlayButton";

/**
 * Plays a genre's loop. The loop is built in the browser the first time, so there
 * is a short loading state. Pressing it in Default or Small plays real audio.
 */
const meta = {
  title: "Components/Play Button",
  component: PlayButton,
  args: { genreId: "house", name: "House", detail: "124 BPM · A minor · 4 bars" },
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div style={{ width: 380, ["--fam" as string]: "#22d3ee", ["--fam-glow" as string]: "#67e8f9" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlayButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Playing: Story = {
  parameters: { atlas: { playing: "house" } },
};

/** The round version used on connection cards. */
export const Small: Story = {
  args: { small: true },
};
