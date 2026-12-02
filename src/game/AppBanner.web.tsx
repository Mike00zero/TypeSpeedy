/**
 * Web only: on an iPhone or iPad browser, suggest the App Store app with a slim banner at the top
 * of the main menu. Closing it hides it for good in this browser. Computers and Android never see it.
 */
import { useEffect, useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { fonts, type Palette } from "./theme";

const APP_STORE_URL = "https://apps.apple.com/app/id6836007790";
const DISMISSED = "typespeedy.appBannerDismissed";

/** Height the banner takes at the top of the menu, so the menu can make room for it. */
export const APP_BANNER_HEIGHT = 64;

/** iPhone, iPod or iPad. iPads in Safari's default desktop mode say "Macintosh" but have a touch screen. */
function onAppleMobile(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export function useAppBanner(): { show: boolean; dismiss: () => void } {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!onAppleMobile()) return;
    AsyncStorage.getItem(DISMISSED)
      .then(v => setShow(v !== "1"))
      .catch(() => setShow(true));
  }, []);
  const dismiss = () => {
    setShow(false);
    AsyncStorage.setItem(DISMISSED, "1").catch(() => {});
  };
  return { show, dismiss };
}

export function AppBanner({ c, top, onClose }: { c: Palette; top: number; onClose: () => void }) {
  return (
    <View style={[s.wrap, { top }]} pointerEvents="box-none">
      <View style={[s.card, { backgroundColor: c.surface, borderColor: c.line }]}>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close" style={s.close}>
          <Text style={[s.closeText, { color: c.muted }]}>✕</Text>
        </Pressable>
        <Image source={require("../../assets/app-icon-small.png")} style={s.icon} />
        <View style={s.text}>
          <Text style={[s.title, { color: c.ink }]} numberOfLines={1}>
            Typo Tyrant for iPhone & iPad
          </Text>
          <Text style={[s.sub, { color: c.muted }]} numberOfLines={1}>
            Free on the App Store
          </Text>
        </View>
        <Pressable
          onPress={() => Linking.openURL(APP_STORE_URL)}
          style={[s.get, { backgroundColor: c.gold }]}
          accessibilityRole="link"
          accessibilityLabel="Get Typo Tyrant on the App Store"
        >
          <Text style={s.getText}>GET</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, alignItems: "center", paddingHorizontal: 12 },
  card: {
    width: "100%",
    maxWidth: 560,
    height: APP_BANNER_HEIGHT - 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  close: { paddingHorizontal: 2 },
  closeText: { fontSize: 14 },
  icon: { width: 38, height: 38, borderRadius: 9 },
  text: { flex: 1, minWidth: 0 },
  title: { fontFamily: fonts.bodyStrong, fontSize: 14 },
  sub: { fontFamily: fonts.body, fontSize: 12 },
  get: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 7 },
  getText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: "#1A1020", letterSpacing: 0.5 },
});
