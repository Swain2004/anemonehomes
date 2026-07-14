import React from "react";
import { 
  View, ScrollView, Image, ActivityIndicator, StyleSheet, 
  Dimensions, Alert, Linking, StatusBar, Pressable 
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { useFlatDetail } from "@/features/inventory/hooks/useInventory";
import { S3_IMAGES, S3_FLOORPLANS, S3_DOCUMENTS, S3_VIDEOS, S3_CATEGORY_VIDEOS } from "@/config/s3Assets";

const { width: W, height: H } = Dimensions.get("window");

// ─── Palette & Styles ─────────────────────────────────────────────────────────
const GOLD  = "#C9A76A";
const IVORY = "#FAF6EF";

const CATEGORY_STYLE: Record<string, { accent: string; gradient: [string, string] }> = {
  "Majestic":     { accent: "#C9A76A", gradient: ["#2C1A06", "#0A0806"] },
  "Imperial":     { accent: "#9B6EC8", gradient: ["#1A0A2E", "#0A0614"] },
  "Palacia":      { accent: "#4DC87A", gradient: ["#071E10", "#030D08"] },
  "Smart Living": { accent: "#6ABFC9", gradient: ["#071E28", "#030D16"] },
};

function formatPrice(price: string | number) {
  const value = typeof price === "string" ? parseFloat(price) : price;
  if (!value) return "Price on Request";
  return `₹${(value / 100000).toFixed(1)}L`;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function FlatDetailsScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  
  const { flatId } = route.params;
  const { data: flat, isLoading } = useFlatDetail(flatId);

  if (isLoading || !flat) {
    return (
      <View style={s.center}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <ActivityIndicator color={GOLD} size="large" />
      </View>
    );
  }

  const categoryName = flat.flatCategory?.name || "Majestic";
  const cfg = CATEGORY_STYLE[categoryName] ?? { accent: GOLD, gradient: ["#1A1208", "#080806"] as [string, string] };
  const accent = cfg.accent;

  // For Jodi units, the backend might just send the base flat, but we format the label for display
  const isJodi = ["Imperial", "Majestic", "Palacia"].includes(categoryName);
  const displayTitle = isJodi ? `Jodi Unit` : `Flat ${flat.flatNumber}`;
  const displaySub = isJodi ? `${flat.flatNumber} & ${parseInt(flat.flatNumber)+1}` : `Individual Residence`;

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ── Background ── */}
      <View style={StyleSheet.absoluteFillObject}>
        {flat.images?.[0]?.url ? (
          <Image source={{ uri: flat.images[0].url }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        ) : (
          <Image source={{ uri: S3_IMAGES.hero }} style={{ width: "100%", height: "100%", opacity: 0.3 }} resizeMode="cover" />
        )}
      </View>

      <LinearGradient
        colors={["rgba(5,3,1,0.6)", "rgba(5,3,1,0.85)", "#050301"]}
        locations={[0, 0.4, 0.7]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      <LinearGradient
        colors={[cfg.gradient[0] + "AA", "transparent"]}
        style={[StyleSheet.absoluteFillObject, { height: "50%" }]}
        pointerEvents="none"
      />

      {/* ── Header ── */}
      <View style={[s.header, { paddingTop: insets.top + 10, borderBottomColor: accent + "28" }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[s.back, { backgroundColor: accent + "22", borderColor: accent + "44" }]}
        >
          <AppText style={{ color: accent, fontSize: 18 }}>←</AppText>
        </Pressable>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <AppText style={[s.catName, { color: IVORY }]}>{categoryName}</AppText>
          <AppText style={[s.catSub, { color: accent + "99" }]}>
            9 Anemone Heights
          </AppText>
        </View>
        <View style={[s.accentDot, { backgroundColor: accent }]} />
      </View>

      {/* ── Content ── */}
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 80, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingHorizontal: 20 }}>
          
          {/* Title Area */}
          <View style={{ marginTop: 20, marginBottom: 30 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <AppText style={{ color: accent, fontSize: 12, letterSpacing: 2, textTransform: "uppercase" }}>
                {categoryName}
              </AppText>
            </View>

            <AppText style={[s.heroTitle, { color: IVORY }]}>{displayTitle}</AppText>
            <AppText style={[s.heroSub, { color: "rgba(250,246,239,0.5)" }]}>{displaySub}</AppText>

            <AppText style={[s.price, { color: accent }]}>{formatPrice(flat.price)}</AppText>
          </View>

          {/* Details Card */}
          <View style={[s.glassCard, { borderColor: accent + "33", backgroundColor: "rgba(255,255,255,0.03)" }]}>
            <DetailRow label="Floor" value={String(flat.floor?.floorNumber || "—")} accent={accent} />
            <View style={[s.hairline, { backgroundColor: accent + "22" }]} />
            <DetailRow label="Area" value={`${(flat.areaSqft || 0).toLocaleString()} sq.ft`} accent={accent} />
            <View style={[s.hairline, { backgroundColor: accent + "22" }]} />
            <DetailRow label="Configuration" value={flat.configuration ?? (isJodi ? "4 BHK" : "2 BHK")} accent={accent} />
          </View>

          {/* Description */}
          {flat.description && (
            <View style={{ marginTop: 30 }}>
              <AppText style={{ color: IVORY, fontSize: 16, letterSpacing: 0.5, marginBottom: 10 }}>Description</AppText>
              <AppText style={{ color: "rgba(250,246,239,0.6)", fontSize: 13, lineHeight: 22 }}>
                {flat.description}
              </AppText>
            </View>
          )}

          {/* Action Buttons */}
          <View style={{ marginTop: 40, gap: 12 }}>
            <AppText style={{ color: IVORY, fontSize: 16, letterSpacing: 0.5, marginBottom: 5 }}>Documents & Media</AppText>

            <ActionButton 
              label="View Floor Plan" 
              icon="⛶"
              accent={accent}
              onPress={() => {
                const FLOOR_PLANS = S3_FLOORPLANS;
                const url = FLOOR_PLANS[categoryName];
                if (url) {
                  Linking.openURL(url).catch(() => Alert.alert("Error", "Could not open the floor plan."));
                } else {
                  Alert.alert("Floor Plan", "Floor plan not yet available for this category.");
                }
              }} 
            />

            <ActionButton 
              label="Watch Video Tour" 
              icon="▶"
              accent={accent}
              onPress={() => {
                const videoUrl = flat.videos?.[0]?.url || S3_CATEGORY_VIDEOS[categoryName] || S3_VIDEOS.mainVideo;
                Linking.openURL(videoUrl).catch(() => Alert.alert("Error", "Could not open video"));
              }} 
            />

            <ActionButton 
              label="Download Brochure" 
              icon="↓"
              accent={accent}
              onPress={() => {
                const BROCHURE_URL = S3_DOCUMENTS.brochure;
                Linking.openURL(BROCHURE_URL).catch(() =>
                  Alert.alert("Error", "Could not open the brochure.")
                );
              }} 
            />
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

// ─── Subcomponents ────────────────────────────────────────────────────────────

function DetailRow({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <View style={s.detailRow}>
      <AppText style={{ color: "rgba(250,246,239,0.5)", fontSize: 13, letterSpacing: 0.5 }}>{label}</AppText>
      <AppText style={{ color: IVORY, fontSize: 15, letterSpacing: 0.5 }}>{value}</AppText>
    </View>
  );
}

function ActionButton({ label, icon, accent, onPress }: { label: string; icon: string; accent: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.actionBtn,
        {
          borderColor: pressed ? accent : accent + "55",
          backgroundColor: pressed ? accent + "22" : "rgba(255,255,255,0.02)",
        }
      ]}
    >
      <View style={[s.actionIconWrap, { backgroundColor: accent + "1A" }]}>
        <AppText style={{ color: accent, fontSize: 14 }}>{icon}</AppText>
      </View>
      <AppText style={{ color: IVORY, fontSize: 14, letterSpacing: 1 }}>{label}</AppText>
    </Pressable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050301" },
  center: { flex: 1, backgroundColor: "#050301", alignItems: "center", justifyContent: "center" },
  
  header: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 50,
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(5,3,1,0.75)",
  },
  back: {
    width: 40, height: 40, borderRadius: 12, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  catName: { fontSize: 20, fontWeight: "300", letterSpacing: 0.3 },
  catSub:  { fontSize: 10, letterSpacing: 0.4, marginTop: 2 },
  accentDot: { width: 8, height: 8, borderRadius: 4 },

  availPill: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderWidth: 1, borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  availDot: { width: 5, height: 5, borderRadius: 2.5 },
  availText: { color: "#4DC87A", fontSize: 10, fontWeight: "600", letterSpacing: 0.5 },

  heroTitle: { fontSize: 34, fontWeight: "300", letterSpacing: 1 },
  heroSub: { fontSize: 14, letterSpacing: 0.5, marginTop: 4 },
  price: { fontSize: 28, fontWeight: "400", letterSpacing: 1, marginTop: 16 },

  glassCard: {
    borderWidth: 1, borderRadius: 16,
    padding: 16,
  },
  detailRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 12,
  },
  hairline: { height: 1 },

  actionBtn: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderWidth: 1, borderRadius: 12,
    padding: 12,
  },
  actionIconWrap: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: "center", justifyContent: "center",
  },
});
