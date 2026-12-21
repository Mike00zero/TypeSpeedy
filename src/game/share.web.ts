export type ShareOutcome = "shared" | "copied" | "failed";

/**
 * Copies text right away, inside the click. A hidden text box plus the browser's copy command
 * works in every desktop browser, including ones where the newer clipboard API quietly does nothing.
 */
function copyNow(text: string): boolean {
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none";
  const prev = document.activeElement as HTMLElement | null;
  document.body.appendChild(box);
  box.focus();
  box.select();
  box.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  box.remove();
  prev?.focus?.();
  return ok;
}

/**
 * Phones and tablets get the browser's share sheet. Computers (and browsers without one)
 * copy the text instead, since a desktop share sheet rarely has the app people want.
 */
export async function shareText(message: string): Promise<ShareOutcome> {
  const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  if (touch && typeof navigator.share === "function") {
    try {
      await navigator.share({ text: message });
      return "shared";
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return "shared"; // they closed the sheet
    }
  }
  if (copyNow(message)) return "copied";
  try {
    await navigator.clipboard.writeText(message);
    return "copied";
  } catch {
    return "failed";
  }
}
