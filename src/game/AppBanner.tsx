/**
 * The "Get the iPhone app" banner is web only (see AppBanner.web.tsx). Inside the app it's never shown.
 */
import type { Palette } from "./theme";

/** Height the banner takes at the top of the menu, so the menu can make room for it. */
export const APP_BANNER_HEIGHT = 0;

export function useAppBanner(): { show: boolean; dismiss: () => void } {
  return { show: false, dismiss: () => {} };
}

export function AppBanner(_props: { c: Palette; top: number; onClose: () => void }) {
  return null;
}
