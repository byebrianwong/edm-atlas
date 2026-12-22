/**
 * Windows this wide or narrower use the phone layout: the panel is a sheet at the
 * bottom. That includes small tablets held upright, where a side panel would leave
 * too little room for the map. The media queries in ui.css and app.css use the
 * same number.
 */
export const PHONE_MAX = 800;

/**
 * How much of the window the detail panel covers, in px. The map reads this to
 * place an open genre and its connections in the part you can still see.
 */
export const insets = { right: 0, bottom: 0 };

export function setInsets(next: { right: number; bottom: number }): void {
  insets.right = next.right;
  insets.bottom = next.bottom;
}
