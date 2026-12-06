/**
 * Tiny shared state between the Cover (leather + photo pages) and the page Deck.
 * Plain module variables: no React, no re-renders.
 */
let active = false;
let activatedAt = 0;
let lastWheel = 0;
let lastEvent: WheelEvent | null = null;
let lastFresh = false;
let lastActivity = 0;

/** Cover tells the deck whether the site is open (covers swung/flipped away). */
export function setDeckActive(v: boolean) {
  if (v && !active) activatedAt = performance.now();
  active = v;
}
/** Active, and has been for a moment (so the wheel gesture that opened the cover doesn't also turn a page). */
export const deckActive = () => active && performance.now() - activatedAt > 650;

/**
 * True for the first wheel event of a new gesture (a pause since the previous event).
 * Memoised per event so several listeners can ask about the same event.
 */
export function freshGesture(e: WheelEvent): boolean {
  if (e === lastEvent) return lastFresh;
  const now = performance.now();
  lastFresh = now - lastWheel > 160;
  lastWheel = now;
  lastEvent = e;
  return lastFresh;
}

/** The deck was turned or scrolled just now. */
export const markDeckActivity = () => (lastActivity = performance.now());
export const deckIdleMs = () => performance.now() - lastActivity;

/** Jump to a page by its id (e.g. "about", "projects"). */
export const goToPage = (id: string) =>
  window.dispatchEvent(new CustomEvent("deck:goto", { detail: id }));

/** On the first page of the deck, scrolled to its very top. */
export function atDeckStart(): boolean {
  const el = document.querySelector<HTMLElement>(
    '[data-deck-page][data-current="true"]',
  );
  return !!el && el.dataset.index === "0" && el.scrollTop <= 0;
}
