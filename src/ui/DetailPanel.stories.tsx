import type { Meta, StoryObj } from "@storybook/react-vite";
import DetailPanel from "./DetailPanel";

/**
 * The panel that opens when you pick a genre. The header gives the tempo, the beat
 * type and where the genre began. Below it are three tabs:
 *
 * - **Sound**: how to recognize the genre, and its drums, bass, harmony and hook,
 *   each with its real pattern and a loop you can take apart
 * - **Connections**: every linked genre and the reason for the link
 * - **Tracks**: real tracks on Spotify
 *
 * Each story sets `selectedId` and `panelTab` through `parameters.atlas`.
 */
const meta = {
  title: "Overview/Detail Panel",
  component: DetailPanel,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Opens from the map, the list or search. `Esc`, the close button and the " +
          "logo close it. Genre names on the Connections tab open that genre.",
      },
    },
  },
} satisfies Meta<typeof DetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Sound tab for the genre with the most links. */
export const House: Story = {
  parameters: { atlas: { selectedId: "house" } },
};

/** The Connections tab, with all three kinds of link. */
export const Connections: Story = {
  parameters: { atlas: { selectedId: "trance", panelTab: "connections" } },
};

/** A half-time beat, and a genre with layers switched off. */
export const Dubstep: Story = {
  parameters: { atlas: { selectedId: "dubstep", muted: ["harmony"], solo: null } },
};

/** The only genre in its family. */
export const Synthwave: Story = {
  parameters: { atlas: { selectedId: "synthwave", panelTab: "connections" } },
};
