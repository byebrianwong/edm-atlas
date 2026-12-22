/**
 * Renders loops off the main thread, so the map keeps moving while audio is made.
 * Send a genre id; get that genre's stems back.
 */

import { LOOPS } from "../data/loops";
import { renderLoop, type RenderedLoop } from "./render";

export type RenderReply = { id: string; loop: RenderedLoop };

self.onmessage = (e: MessageEvent<string>) => {
  const id = e.data;
  const loop = renderLoop(LOOPS[id]);
  const reply: RenderReply = { id, loop };
  // Transfer the audio instead of copying it. One loop is about 10 MB.
  const transfer = Object.values(loop.stems).flatMap((s) => s.map((side) => side.buffer));
  self.postMessage(reply, { transfer });
};
