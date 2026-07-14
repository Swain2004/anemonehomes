import React from "react";
import { Platform, View, StyleSheet, useWindowDimensions } from "react-native";

interface Props {
  children: React.ReactNode;
}

/**
 * WebPhoneWrapper
 *
 * Behaviour (per product decision):
 *  - Native (iOS/Android phones, tablets, iPads): render children full-screen.
 *    Screens already adapt via `useWindowDimensions()`, so real devices stay fluid.
 *  - Web, narrow widths (< DESKTOP_MIN): render children full-screen and fluid.
 *    This covers mobile browsers, tablets and iPad-sized viewports.
 *  - Web, wide desktop (>= DESKTOP_MIN): render the app inside a centered phone
 *    device frame.
 *
 * The frame is an <iframe> that loads the same app with `?frame=phone`. This is
 * essential: `useWindowDimensions()` on web reads the real browser window, so if
 * we merely shrank the app into a 430px <View>, every screen would still think it
 * is 1920px wide and render the cramped desktop layout. Loading the app in an
 * iframe makes the inner `window.innerWidth` equal the frame width, so the phone
 * layout renders correctly.
 */

const DESKTOP_MIN = 1024;
const PHONE_WIDTH = 414;
const PHONE_MAX_HEIGHT = 896;
const BEZEL = 14;

export function WebPhoneWrapper({ children }: Props) {
  const { width, height } = useWindowDimensions();

  // Real devices: never frame.
  if (Platform.OS !== "web") {
    return <>{children}</>;
  }

  const search =
    typeof window !== "undefined" ? window.location.search : "";
  const isInsideFrame = /[?&]frame=phone\b/.test(search);

  // Inside the iframe, or on mobile/tablet/iPad web widths -> fluid full screen.
  if (isInsideFrame || width < DESKTOP_MIN) {
    return <>{children}</>;
  }

  // Wide desktop web -> centered phone device frame.
  const frameHeight = Math.min(height - 64, PHONE_MAX_HEIGHT);
  const pathname =
    typeof window !== "undefined" ? window.location.pathname : "/";
  const src = `${pathname}?frame=phone`;

  return (
    <View style={styles.backdrop}>
      <View
        style={[
          styles.bezel,
          {
            width: PHONE_WIDTH + BEZEL * 2,
            height: frameHeight + BEZEL * 2,
          },
        ]}
      >
        <View style={styles.notch} />
        <iframe
          src={src}
          title="9 Anemone Heights"
          style={{
            width: PHONE_WIDTH,
            height: frameHeight,
            border: "none",
            borderRadius: 42,
            backgroundColor: "#0A0A0A",
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "#0D0D0D",
    alignItems: "center",
    justifyContent: "center",
  },
  bezel: {
    backgroundColor: "#050505",
    borderRadius: 56,
    padding: BEZEL,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2A2723",
    // @ts-ignore – web-only shadow
    boxShadow:
      "0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(200,169,126,0.18)",
  },
  notch: {
    position: "absolute",
    top: BEZEL,
    left: "50%",
    width: 150,
    height: 26,
    marginLeft: -75,
    backgroundColor: "#050505",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    zIndex: 10,
  },
});
