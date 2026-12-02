# Typo Tyrant on the web

The same app, built for browsers with Expo's web support. Same modes, both looks, music, achievements, stats, themes, word packs, and Pro limits.

```bash
npm run web                # try it locally (development: Pro unlocks free until Gumroad is set up)
npm run export:web         # release build into dist/
python3 -m http.server 8090 -d dist   # serve the release build at http://localhost:8090
npm run deploy:web         # export + deploy a preview link on EAS Hosting
npm run deploy:web:prod    # export + deploy to production (playtypotyrant.com once the domain is set)
```

## What changed for desktop

- **Typing:** type on the keyboard right away. If you click elsewhere, the next key press goes back to the game. Esc pauses and resumes. Enter starts, resumes, or plays again.
- **Quest row:** arrow buttons at both ends, since a mouse wheel can't scroll it sideways.
- **Settings:** Vibration and Daily reminder are hidden (computers can't do either).
- **Sound:** browsers block audio until the first click or key press. Music starts then.
- **Saving:** progress saves in the browser's storage, one copy per browser.
- **Layout:** the play area stays a centered column on wide screens. A hidden 5000px-wide sample used to make the page scroll sideways; that's fixed.
- **Pro:** `src/game/purchases.web.ts` replaces `purchases.ts` in the browser, so the web build no longer includes RevenueCat (bundle went from 2.2 MB to 964 KB). Pro is sold through Gumroad with license keys (below). The Gumroad product is filled in, so release builds sell Pro. (With it blank, they show "Coming soon on the web".)

iOS is unchanged. Every web-only change is behind `Platform.OS === "web"` or in the `.web.ts` file.

## Pro on the web: Gumroad license keys

Chosen: Gumroad. (Lemon Squeezy stopped taking new stores on November 16, 2026 and shuts down March 31, 2027.)

How a player buys Pro:
1. Paywall → **Buy Pro · $3.99** opens your Gumroad page in a new tab. Gumroad takes the payment and handles sales tax and VAT (it's the merchant of record).
2. Gumroad emails a license key (it's also on the receipt and in their Gumroad library).
3. They paste it into **Already bought Pro?** on the paywall. The game checks it with Gumroad and unlocks Pro in that browser.
4. On each launch the game re-checks the key quietly. A refunded or charged-back key turns Pro off. If Gumroad can't be reached, Pro stays on.

Details: no server needed (Gumroad's license check accepts calls from any website, confirmed). A key works in up to 10 browsers (`MAX_ACTIVATIONS`). Web Pro and iPhone Pro are separate purchases. Fees are about 10% + 50¢ per sale (≈ $0.90 on $3.99); check Gumroad's pricing page.

Gumroad product: https://typotyrant.gumroad.com/l/hmvdmn (product ID `qDCZbslHT09b0YcRs3IiZg==`), filled in on 2026-12-02.

### Gumroad setup steps (done)
1. Create a Gumroad account and a product: "Typo Tyrant Pro", $3.99, digital.
2. In the product's settings, turn on **Generate a unique license key per sale**.
3. In the receipt or product content, tell buyers: "Paste this key into Typo Tyrant on the web: Settings → Unlock → Already bought Pro?"
4. Send me the **product ID** (product → Content tab → license key block) and the **product page link** (like `https://yourname.gumroad.com/l/typotyrant-pro`). I'll put them in `GUMROAD` at the top of `src/game/purchases.web.ts`.
5. Make one test purchase (Gumroad lets you buy your own product, or use a 100% discount code) and paste the key to confirm.

## Hosting: EAS Hosting + playtypotyrant.com

Done: `app.json` has `web.output: "single"` plus the page name, description and colors. Deploy scripts are in `package.json` (see the top of this file).

Production live at https://typotyrant.expo.app (deployed 2026-12-02). First preview: https://typotyrant--7yv6qg88ak.expo.app.

Domain: **playtypotyrant.com**, registered at Porkbun (typotyrant.com was already taken).

### Your setup steps (hosting)
1. ~~Paid Expo plan~~ You have Starter, which includes one custom domain per project.
2. ~~Deploy to production~~ Done 2026-12-02. The domain always points at the production version.
3. Expo dashboard → project → **Hosting settings** → **Custom domain** → enter `playtypotyrant.com`. It lists three DNS records.
4. Porkbun → Domain Management → playtypotyrant.com → **DNS**:
   - First delete Porkbun's default parking records (an ALIAS on the bare domain and a `*` CNAME, both pointing at Porkbun's parking page). They clash with the new ones.
   - Add the records the dashboard shows, one at a time, pressing Refresh in the dashboard after each: the **TXT** on `_cf-custom-hostname`, the **CNAME** on `_acme-challenge`, then the **A** record on the bare domain (leave Porkbun's host field empty), usually `172.66.0.241`.
   - Optional: a **CNAME** on `www` → `origin.expo.app`, so www.playtypotyrant.com redirects to playtypotyrant.com.
5. Wait for all checks to pass (usually minutes, occasionally up to an hour).

After that, every update is `npm run deploy:web:prod`. Updating the iPhone app (`eas build`, `eas submit`, `eas update`) is unaffected.

## Not checked yet

- Safari and Firefox: tested only in Chromium (the built-in browser). Try a round in Safari before sharing.
- A real Gumroad purchase: the key flow was tested only with a made-up key, which Gumroad correctly rejected.
- Pro saved in browser storage can be edited by a determined user. That's normal for a client-only game and doesn't affect iPhone sales.
