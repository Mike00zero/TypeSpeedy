import { Share } from "react-native";

export type ShareOutcome = "shared" | "copied" | "failed";

/** Opens the system share sheet with the given text. */
export async function shareText(message: string): Promise<ShareOutcome> {
  try {
    await Share.share({ message });
    return "shared";
  } catch {
    return "failed";
  }
}
