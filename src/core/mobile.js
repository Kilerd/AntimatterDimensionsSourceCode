/**
 * Phone and tablet layout. This is purely a display state and is never written into the save: the player's own choice
 * between the Modern and Classic UI stays untouched and applies again on wider screens.
 */
const query = window.matchMedia("(max-width: 1023px)");

export const MobileLayout = {
  get isActive() {
    return query.matches;
  },
  // The Modern UI is the one with a mobile layout, so it is always used on small screens
  get usesModernUI() {
    return query.matches || player.options.newUI;
  },
  apply() {
    document.documentElement.classList.toggle("is-mobile", query.matches);
    if (!ui.view.initialized) return;
    ui.view.isMobile = query.matches;
    ui.view.newUI = this.usesModernUI;
    Theme.set(Theme.currentName());
  }
};

document.documentElement.classList.toggle("is-mobile", query.matches);
// Only exists on iOS, where the page height works differently when opened from the home screen
document.documentElement.classList.toggle("is-home-screen", navigator.standalone === true);
query.addEventListener("change", () => MobileLayout.apply());
