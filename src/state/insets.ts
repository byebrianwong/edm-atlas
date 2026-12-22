/**
 * How much of the window the detail panel covers, in px. The map reads this to
 * place an open genre and its connections in the part you can still see.
 */
export const insets = { right: 0, bottom: 0 };

export function setInsets(next: { right: number; bottom: number }): void {
  insets.right = next.right;
  insets.bottom = next.bottom;
}
