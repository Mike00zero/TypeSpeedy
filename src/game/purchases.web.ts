/**
 * Buying Typo Tyrant Pro in the browser, with Gumroad. Metro picks this file over purchases.ts
 * for web builds, so the web bundle never loads the RevenueCat native SDK.
 *
 * How it works (no server needed):
 * 1. "Buy Pro" opens the Gumroad product page in a new tab. Gumroad takes the payment and handles
 *    sales tax and VAT.
 * 2. Gumroad emails the buyer a license key (it's also on their receipt page and in their Gumroad
 *    library). They paste it into the paywall.
 * 3. We check the key with Gumroad's public license API (callable from any website) and save it in
 *    this browser. On every launch we check it again quietly, so refunds and chargebacks take Pro away.
 *
 * Setup: create the product on Gumroad with "Generate a unique license key per sale" turned on,
 * then fill in GUMROAD below. Until then, development builds unlock Pro for free ("test mode")
 * and release builds show the paywall with a "coming soon" note.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const GUMROAD = {
  /** The product's ID: on Gumroad, product → Content tab → the license key block. Public by design. */
  productId: "qDCZbslHT09b0YcRs3IiZg==",
  /** The product page buyers pay on, e.g. "https://typotyrant.gumroad.com/l/pro". */
  checkoutUrl: "https://typotyrant.gumroad.com/l/hmvdmn",
};

/** One key may be activated in this many browsers before we ask the buyer to get in touch. */
const MAX_ACTIVATIONS = 10;
const VERIFY_URL = "https://api.gumroad.com/v2/licenses/verify";
const KEY_STORAGE = "typespeedy.licenseKey";

export type PurchaseResult = { ok: true } | { ok: false; reason: string; cancelled?: boolean };

const CONFIGURED = GUMROAD.productId !== "" && GUMROAD.checkoutUrl !== "";

/** A real store is connected. */
export const STORE_AVAILABLE = CONFIGURED;

/** No store yet, so development builds unlock Pro for free so the paywall can be tried. */
export const PURCHASES_TEST_MODE = __DEV__ && !CONFIGURED;

/** Pro is bought outside the app and unlocked by pasting a license key. */
export const LICENSE_KEYS = CONFIGURED;

/** Shown on the paywall when Pro can't be bought here. Null once Gumroad is set up. */
export const PURCHASES_NOTE: string | null =
  CONFIGURED || PURCHASES_TEST_MODE ? null : "Coming soon on the web. Pro is available now in the iPhone and iPad app.";

type Verify =
  | { kind: "ok" }
  | { kind: "invalid"; reason: string } // Gumroad answered: this key doesn't unlock Pro
  | { kind: "offline" }; // couldn't reach Gumroad

/** Asks Gumroad about a key. `activate` counts this browser as one more use of the key. */
async function verify(key: string, activate: boolean): Promise<Verify> {
  let data: {
    success?: boolean;
    message?: string;
    uses?: number;
    purchase?: { product_id?: string; refunded?: boolean; chargebacked?: boolean; disputed?: boolean; dispute_won?: boolean };
  };
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        product_id: GUMROAD.productId,
        license_key: key,
        increment_uses_count: activate ? "true" : "false",
      }).toString(),
    });
    if (res.status >= 500 || res.status === 429) return { kind: "offline" }; // Gumroad down or busy
    data = await res.json();
  } catch {
    return { kind: "offline" };
  }
  const p = data.purchase;
  if (!data.success || !p || p.product_id !== GUMROAD.productId) {
    return { kind: "invalid", reason: "That license key wasn't found. Check it against your Gumroad receipt and try again." };
  }
  if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won)) {
    return { kind: "invalid", reason: "This purchase was refunded, so the key no longer unlocks Pro." };
  }
  if (activate && (data.uses ?? 0) > MAX_ACTIVATIONS) {
    return {
      kind: "invalid",
      reason: "This key has been used in too many browsers. Contact Typo Tyrant support with your receipt and we’ll sort it out.",
    };
  }
  return { kind: "ok" };
}

async function savedKey(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(KEY_STORAGE);
  } catch {
    return null;
  }
}

export async function getProPrice(): Promise<string | null> {
  return null; // the paywall shows PRO.fallbackPrice, which matches the Gumroad price
}

/** Re-checks the saved key on launch. Null (keep the saved status) when there's no key or no connection. */
export async function checkProOwned(): Promise<boolean | null> {
  if (!CONFIGURED) return null;
  const key = await savedKey();
  if (!key) return null;
  const r = await verify(key, false);
  if (r.kind === "offline") return null;
  return r.kind === "ok";
}

/** Opens the Gumroad checkout in a new tab. Pro unlocks once the buyer pastes their key. */
export async function buyPro(): Promise<PurchaseResult> {
  if (PURCHASES_TEST_MODE) return { ok: true };
  if (!CONFIGURED) return { ok: false, reason: "Buying Pro on the web is coming soon." };
  // Called straight from the button press, so browsers allow the new tab. If a popup blocker stops
  // it anyway, go to Gumroad in this tab (progress is saved, and the key comes by email).
  const tab = window.open(GUMROAD.checkoutUrl, "_blank");
  if (tab) tab.opener = null;
  else window.location.href = GUMROAD.checkoutUrl;
  return { ok: false, reason: "", cancelled: true }; // not bought yet; the paywall explains the next step
}

/** Checks a pasted license key and, if it's good, remembers it in this browser. */
export async function activateLicense(rawKey: string): Promise<PurchaseResult> {
  const key = rawKey.trim();
  if (!CONFIGURED) return { ok: false, reason: "Buying Pro on the web is coming soon." };
  if (!key) return { ok: false, reason: "Paste the license key from your Gumroad receipt." };
  const r = await verify(key, true);
  if (r.kind === "offline") return { ok: false, reason: "Couldn't reach Gumroad. Check your connection and try again." };
  if (r.kind === "invalid") return { ok: false, reason: r.reason };
  try {
    await AsyncStorage.setItem(KEY_STORAGE, key);
  } catch {}
  return { ok: true };
}

/** Re-checks the key saved in this browser (there's no account to restore from). */
export async function restorePro(): Promise<PurchaseResult> {
  const key = CONFIGURED ? await savedKey() : null;
  if (!key) return { ok: false, reason: "Paste the license key from your Gumroad receipt to unlock Pro." };
  const r = await verify(key, false);
  if (r.kind === "offline") return { ok: false, reason: "Couldn't reach Gumroad. Check your connection and try again." };
  return r.kind === "ok" ? { ok: true } : { ok: false, reason: r.reason };
}
