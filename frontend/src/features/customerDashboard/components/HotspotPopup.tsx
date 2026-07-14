import React, { useRef, useEffect } from "react";
import {
  Modal,
  View,
  ScrollView,
  Image,
  Pressable,
  Animated,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppText } from "@/components/ui/AppText";
import { S3_IMAGES } from "@/config/s3Assets";

// ─── Popup data per hotspot id ────────────────────────────────────────────────
interface PopupData {
  name: string;
  tagline: string;
  floors?: string;
  sqft?: string;
  description: string;
  marketing: string;
  accent: string;
  gradient: readonly [string, string, string];
  hasInventory: boolean;
  isAmenity?: boolean;
}

export const POPUP_CONFIG: Record<string, PopupData> = {
  majestic: {
    name: "Majestic",
    tagline: "Residences Above the Ordinary",
    floors: "12–18",
    sqft: "1,500",
    description:
      "Luxury residences designed with spacious layouts and breathtaking city views. Each home is a masterpiece of architecture and comfort.",
    marketing:
      "Where panoramic vistas meet contemporary luxury — the Majestic collection defines elevated living for those who deserve nothing less.",
    accent: "#C9A76A",
    gradient: ["#2C1A06", "#1A1008", "#0A0806"],
    hasInventory: true,
  },
  imperial: {
    name: "Imperial",
    tagline: "Crafted for the Discerning Few",
    floors: "12–18",
    sqft: "1,800",
    description:
      "Spacious homes of commanding presence, designed for comfort and timeless elegance with premium finishes throughout.",
    marketing:
      "Imperial residences are a statement of mastery. Every corridor, every window, every surface — a testament to uncompromising luxury.",
    accent: "#9B6EC8",
    gradient: ["#1A0A2E", "#110820", "#0A0614"],
    hasInventory: true,
  },
  palacia: {
    name: "Palacia",
    tagline: "Serene. Exclusive. Refined.",
    floors: "12–18",
    sqft: "2,200",
    description:
      "Exclusive residences offering serene city views and refined finishes for the ultimate luxury living experience.",
    marketing:
      "Palacia is an ode to refined living — where absolute privacy meets panoramic splendor in every season.",
    accent: "#6ABFC9",
    gradient: ["#071E28", "#051520", "#030D16"],
    hasInventory: true,
  },
  smart: {
    name: "Smart Living",
    tagline: "Modern. Connected. Inspired.",
    floors: "3–10",
    sqft: "1,200",
    description:
      "Contemporary residences with integrated smart home technology, premium amenities, and vibrant community spaces.",
    marketing:
      "The future of urban living — intelligent spaces designed for the way you truly live, work, and thrive.",
    accent: "#5EC47A",
    gradient: ["#071A0C", "#051209", "#030906"],
    hasInventory: true,
  },
  rooftop: {
    name: "Rooftop Garden",
    tagline: "Your World. At the Top.",
    description:
      "Lounge seating, open gazebo, landscaped terraces, and entertainment zones — all above the clouds.",
    marketing:
      "Rise above the city. The Rooftop Garden is a private sky sanctuary crafted for moments of pure leisure and inspired living.",
    accent: "#C9A76A",
    gradient: ["#2C1E06", "#1A1405", "#0A0C04"],
    hasInventory: false,
    isAmenity: true,
  },
  garden: {
    name: "Garden",
    tagline: "A Living Green Sanctuary",
    description:
      "Lush landscaped gardens and curated open green spaces for residents to unwind and reconnect with nature.",
    marketing:
      "Every step through our gardens is a quiet retreat from the world — meticulously crafted with beauty and intention.",
    accent: "#8BC98A",
    gradient: ["#091A09", "#061208", "#040C05"],
    hasInventory: false,
    isAmenity: true,
  },
  parking: {
    name: "Parking",
    tagline: "Seamless, Secure Convenience",
    description:
      "Dedicated multi-level parking facility with 24/7 CCTV security, covered access, and EV charging points.",
    marketing:
      "Your vehicle deserves the same care as your home. A premium parking experience designed for effortless living.",
    accent: "#B8AE9C",
    gradient: ["#161614", "#0F0F0E", "#080807"],
    hasInventory: false,
    isAmenity: true,
  },
  entrance: {
    name: "Main Entrance",
    tagline: "Your Grand Welcome Home",
    description:
      "A double-height grand lobby with concierge services, premium stone flooring, and curated art installations.",
    marketing:
      "First impressions define everything. Our Grand Lobby is designed to awe, inspire, and welcome — every single time.",
    accent: "#E5D5B0",
    gradient: ["#2A1E08", "#1A1306", "#0A0A04"],
    hasInventory: false,
    isAmenity: true,
  },
};

// ─── Component ────────────────────────────────────────────────────────────────
interface Props {
  hotspotId: string;
  onClose: () => void;
  onViewInventory?: (hotspotId: string) => void;
}

export function HotspotPopup({ hotspotId, onClose, onViewInventory }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const data = POPUP_CONFIG[hotspotId];

  // Animations
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const cardScale       = useRef(new Animated.Value(0.82)).current;
  const cardOpacity     = useRef(new Animated.Value(0)).current;
  const cardTranslateY  = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(backdropOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.spring(cardScale, {
        toValue: 1,
        damping: 18,
        stiffness: 220,
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(cardTranslateY, {
        toValue: 0,
        damping: 18,
        stiffness: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  function dismiss() {
    Animated.parallel([
      Animated.timing(backdropOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(cardScale, { toValue: 0.88, duration: 200, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => onClose());
  }

  if (!data) return null;

  // Allow it to be wider on desktop (up to 640px) so it feels like a premium modal.
  const CARD_W = Math.min(W * 0.88, 640);
  
  // Use a shorter aspect ratio for the image on wide screens so it doesn't take up the whole vertical space
  const isWide = CARD_W > 450;
  const IMG_H  = isWide ? CARD_W * 0.42 : CARD_W * 0.56;
  const accent = data.accent;

  return (
    <Modal transparent animationType="none" visible statusBarTranslucent onRequestClose={dismiss}>
      {/* ── Backdrop ── */}
      <Pressable style={StyleSheet.absoluteFill} onPress={dismiss}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.backdrop,
            { opacity: backdropOpacity },
          ]}
        />
      </Pressable>

      {/* ── Card ── */}
      <View style={styles.centerer} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.card,
            {
              width: CARD_W,
              maxHeight: H * 0.86,
              borderColor: accent + "44",
              opacity: cardOpacity,
              transform: [{ scale: cardScale }, { translateY: cardTranslateY }],
            },
          ]}
        >
          {/* ── Hero image ── */}
          <View style={{ width: "100%", height: IMG_H, overflow: "hidden" }}>
            <Image source={{ uri: S3_IMAGES.infographic }} style={styles.heroImg} resizeMode="cover" />
            {/* Category-tinted color wash */}
            <View
              style={[
                StyleSheet.absoluteFillObject,
                { backgroundColor: accent + "22" },
              ]}
            />
            {/* Bottom gradient fade into card */}
            <LinearGradient
              colors={["transparent", data.gradient[0]]}
              locations={[0.5, 1]}
              style={StyleSheet.absoluteFillObject}
            />
            {/* TOP bar: name + close */}
            <View style={styles.heroBar}>
              <View style={[styles.namePill, { borderColor: accent + "55", backgroundColor: "rgba(0,0,0,0.55)" }]}>
                <AppText variant="label" color={accent} style={{ fontSize: 11 }}>
                  {data.name.toUpperCase()}
                </AppText>
              </View>
              <Pressable onPress={dismiss} style={[styles.closeBtn, { borderColor: accent + "44" }]}>
                <AppText variant="label" color={accent} style={{ fontSize: 14 }}>
                  ✕
                </AppText>
              </Pressable>
            </View>
            {/* Accent stripe at very top */}
            <View style={[styles.topStripe, { backgroundColor: accent }]} />
          </View>

          {/* ── Scrollable content ── */}
          <ScrollView
            style={{ backgroundColor: data.gradient[1], flexShrink: 1 }}
            contentContainerStyle={[styles.content, { backgroundColor: data.gradient[1] }]}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Name + tagline */}
            <AppText variant="hero" color="#FAF6EF" style={styles.name}>
              {data.name}
            </AppText>
            <View style={[styles.taglineRow, { borderLeftColor: accent }]}>
              <AppText variant="body" color={accent + "CC"} style={{ fontStyle: "italic" }}>
                {data.tagline}
              </AppText>
            </View>

            {/* Stats row — only for residential categories */}
            {(data.floors || data.sqft) && (
              <View style={[styles.statsRow, { borderColor: accent + "22" }]}>
                {data.floors && (
                  <StatBox label="FLOORS" value={data.floors} accent={accent} />
                )}
                {data.floors && data.sqft && (
                  <View style={[styles.statDivider, { backgroundColor: accent + "33" }]} />
                )}
                {data.sqft && (
                  <StatBox label="SQ.FT" value={data.sqft} accent={accent} />
                )}
              </View>
            )}

            {/* Thin gold divider */}
            <View style={[styles.divider, { backgroundColor: accent + "33" }]} />

            {/* Description */}
            <AppText variant="body" color="rgba(250,246,239,0.7)" style={styles.description}>
              {data.description}
            </AppText>

            {/* Marketing quote */}
            <View style={[styles.quoteBox, { borderColor: accent + "33", backgroundColor: accent + "0D" }]}>
              <AppText variant="caption" color={accent + "AA"} style={styles.quoteMarks}>"</AppText>
              <AppText
                variant="body"
                color="rgba(250,246,239,0.85)"
                style={[styles.quoteText, { fontStyle: "italic" }]}
              >
                {data.marketing}
              </AppText>
            </View>

            {/* Representative apartment image */}
            <AppText variant="label" color={accent} style={styles.sectionLabel}>
              At 9 Anemone Heights
            </AppText>
            <View style={[styles.aptImgWrap, { borderColor: accent + "33" }]}>
              <Image source={{ uri: S3_IMAGES.building }} style={styles.aptImg} resizeMode="cover" />
              <LinearGradient
                colors={[accent + "22", "transparent"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
            </View>

            {/* View Inventory button */}
            {data.hasInventory && (
              <Pressable
                onPress={() => onViewInventory?.(hotspotId)}
                style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1, marginTop: 20 }]}
              >
                <LinearGradient
                  colors={[accent, data.gradient[0].replace("2", "3")]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.inventoryBtn, { borderColor: accent + "44" }]}
                >
                  <AppText variant="label" color="#0A0806" style={{ letterSpacing: 1.2 }}>
                    View Inventory →
                  </AppText>
                </LinearGradient>
              </Pressable>
            )}

            {/* For amenities: subtle close link */}
            {data.isAmenity && (
              <Pressable onPress={dismiss} style={{ marginTop: 20, alignItems: "center" }}>
                <AppText variant="caption" color={accent + "88"}>
                  Close
                </AppText>
              </Pressable>
            )}

            <View style={{ height: 8 }} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── StatBox sub-component ────────────────────────────────────────────────────
function StatBox({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <View style={styles.statBox}>
      <AppText variant="hero" color={accent} style={styles.statValue}>
        {value}
      </AppText>
      <AppText variant="caption" color="rgba(250,246,239,0.45)" style={{ letterSpacing: 0.8 }}>
        {label}
      </AppText>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: "rgba(0,0,0,0.82)",
  },
  centerer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#C9A76A",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 30,
      },
      android: { elevation: 24 },
    }),
  },
  heroImg: {
    width: "100%",
    height: "100%",
  },
  heroBar: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  namePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  topStripe: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  content: {
    padding: 20,
    paddingBottom: 12,
  },
  name: {
    fontSize: 30,
    fontWeight: "300",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  taglineRow: {
    borderLeftWidth: 2,
    paddingLeft: 10,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
  },
  statValue: {
    fontSize: 26,
    fontWeight: "300",
    lineHeight: 30,
  },
  statDivider: {
    width: 1,
    marginVertical: 8,
  },
  divider: {
    height: 1,
    marginBottom: 14,
  },
  description: {
    lineHeight: 22,
    marginBottom: 16,
  },
  quoteBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  quoteMarks: {
    fontSize: 28,
    lineHeight: 20,
    marginBottom: 4,
  },
  quoteText: {
    lineHeight: 22,
  },
  sectionLabel: {
    marginBottom: 10,
    fontSize: 10,
  },
  aptImgWrap: {
    width: "100%",
    height: 130,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
  },
  aptImg: {
    width: "100%",
    height: "100%",
  },
  inventoryBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderRadius: 999,
    borderWidth: 1,
  },
});
