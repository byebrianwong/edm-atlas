/**
 * The DOM elements of the map's names. React creates them (Labels.tsx); the frame
 * loop (Director.tsx) moves them. Keeping them here avoids re-rendering React on
 * every frame.
 */

export const labelEls = new Map<string, HTMLElement>();
export const yearEls = new Map<number, HTMLElement>();
export const card: { el: HTMLElement | null } = { el: null };

/** Cached label sizes, kept up to date by a ResizeObserver. */
export const labelSize = new Map<string, [w: number, h: number]>();

let measurer: CanvasRenderingContext2D | null = null;
const widths = new Map<string, number>();

/** Width of a piece of text in px, without putting it on the page. */
export function textWidth(text: string, font: string): number {
  const key = `${font}|${text}`;
  const hit = widths.get(key);
  if (hit !== undefined) return hit;
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return text.length * 8;
  measurer.font = font;
  const w = measurer.measureText(text).width;
  widths.set(key, w);
  return w;
}

/** Text measured before the web fonts arrive is slightly off, so forget it. */
export function forgetWidths(): void {
  widths.clear();
}
