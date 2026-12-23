import type { Meta, StoryObj } from "@storybook/react-vite";
import DetailPanel from "./DetailPanel";

/**
 * The panel that opens when you pick a genre. The header gives the tempo, the beat
 * type and where the genre began. Below it are three tabs:
 *
 * - **Tracks**: real tracks on Spotify, starting with one recommended track
 * - **Elements**: how to recognize the genre, and its drums, bass, harmony and hook,
 *   each with its real pattern and a loop you can take apart
 * - **History & connections**: how the genre started, every linked genre and the
 *   reason for each link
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
          "logo close it. Genre names on the History & connections tab open that genre.",
      },
    },
  },
} satisfies Meta<typeof DetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Tracks tab, which is the one that opens first. */
export const Tracks: Story = {
  parameters: {
    atlas: { selectedId: "house" },
    // Spotify draws these players, so their look can change without a code change.
    chromatic: { ignoreSelectors: [".spotify-embed"] },
  },
};

/** The Elements tab for the genre with the most links. */
export const House: Story = {
  parameters: { atlas: { selectedId: "house", panelTab: "sound" } },
};

/** The History & connections tab, with all three kinds of link. */
export const Connections: Story = {
  parameters: { atlas: { selectedId: "trance", panelTab: "connections" } },
};

/** A half-time beat, and a genre with layers switched off. */
export const Dubstep: Story = {
  parameters: { atlas: { selectedId: "dubstep", panelTab: "sound", muted: ["harmony"], solo: null } },
};

/** The only genre in its family. */
export const Synthwave: Story = {
  parameters: { atlas: { selectedId: "synthwave", panelTab: "connections" } },
};
