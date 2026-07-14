import React, { useMemo, useState, useRef, useCallback, useEffect } from "react";
import {
  View, StyleSheet, ScrollView, Pressable,
  StatusBar, Image, Animated, LayoutAnimation,
  UIManager, Platform,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCurrentBuilding } from "@/features/inventory/hooks/useCurrentBuilding";
import { flatsApi, buildingsApi } from "@/api/endpoints";
import type {
  ApartmentCategoryRoute,
  CustomerInventoryNavigation,
} from "@/navigation/types/CustomerInventoryStackTypes";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─── Assets ───────────────────────────────────────────────────────────────────
import { S3_IMAGES } from "@/config/s3Assets";

// ─── Palette ──────────────────────────────────────────────────────────────────
const GOLD  = "#C9A76A";
const IVORY = "#FAF6EF";

const CATEGORY_STYLE: Record<string, { accent: string; gradient: [string, string] }> = {
  "Majestic":     { accent: "#C9A76A", gradient: ["#2C1A06", "#0A0806"] },
  "Imperial":     { accent: "#9B6EC8", gradient: ["#1A0A2E", "#0A0614"] },
  "Palacia":      { accent: "#4DC87A", gradient: ["#071E10", "#030D08"] },
  "Smart Living": { accent: "#6ABFC9", gradient: ["#071E28", "#030D16"] },
};

// ─── Categories ───────────────────────────────────────────────────────────────
const JODI_CATEGORIES = ["Imperial", "Majestic", "Palacia"];

// ─── Data types ───────────────────────────────────────────────────────────────
interface FlatItem {
  flatId: string;
  label: string;   // flat number, e.g. "301"
  area:  number;
}

interface FloorGroup {
  floorNumber: number;
  // For Jodi: jodiLabel = "1801 & 1802", jodiArea = total, jodiIds = [id1, id2]
  jodiLabel?: string;
  jodiArea?:  number;
  jodiIds?:   string[];
  // For Smart: individual flats
  flats?: FlatItem[];
}

// ─── Customer filter ──────────────────────────────────────────────────────────
function filterCustomerFlats(flats: any[]): any[] {
  return flats.filter(f => !String(f.flatNumber ?? "").endsWith("05"));
}

// ─── Group raw flats into FloorGroup[] ────────────────────────────────────────
function buildFloorGroups(flats: any[], isJodi: boolean): FloorGroup[] {
  const filtered = filterCustomerFlats(flats);

  const byFloor: Record<number, any[]> = {};
  for (const f of filtered) {
    const fn = f.floor?.floorNumber ?? 0;
    if (!byFloor[fn]) byFloor[fn] = [];
    byFloor[fn].push(f);
  }

  const groups: FloorGroup[] = [];
  for (const [fn, items] of Object.entries(byFloor)) {
    const floorNumber = parseInt(fn, 10);
    const sorted = [...items].sort((a, b) =>
      String(a.flatNumber ?? "").localeCompare(String(b.flatNumber ?? ""))
    );

    if (isJodi) {
      // Each pair of 2 flats = 1 Jodi group
      for (let i = 0; i < sorted.length; i += 2) {
        const pair = sorted.slice(i, i + 2);
        groups.push({
          floorNumber,
          jodiLabel: pair.map(f => f.flatNumber ?? "—").join(" & "),
          jodiArea:  pair[0]?.areaSqft ?? 0,
          jodiIds:   pair.map(f => f.id),
        });
      }
    } else {
      // Smart Living: one FloorGroup per floor, with multiple individual FlatItems
      groups.push({
        floorNumber,
        flats: sorted.map(f => ({
          flatId: f.id,
          label:  String(f.flatNumber ?? "—"),
          area:   f.areaSqft ?? 0,
        })),
      });
    }
  }

  return groups.sort((a, b) => b.floorNumber - a.floorNumber);
}

// ─── Jodi Row — direct navigate on press ──────────────────────────────────────
function JodiRow({
  group,
  accent,
  onPress,
  index,
}: {
  group: FloorGroup;
  accent: string;
  onPress: () => void;
  index: number;
}) {
  const tx = useRef(new Animated.Value(50)).current;
  const op = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(tx, { toValue: 0, duration: 360, delay: index * 50, useNativeDriver: true }),
      Animated.timing(op, { toValue: 1, duration: 300, delay: index * 50, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ transform: [{ translateX: tx }], opacity: op }}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          s.row,
          {
            borderColor:     pressed ? accent + "88" : accent + "28",
            backgroundColor: pressed ? accent + "18" : "rgba(15,12,8,0.75)",
          },
        ]}
      >
        <View style={[s.rowAccent, { backgroundColor: accent }]} />

        {/* Floor badge */}
        <View style={[s.floorBadge, { borderColor: accent + "44", backgroundColor: accent + "12" }]}>
          <AppText style={[s.floorBadgeNum, { color: accent }]}>
            {String(group.floorNumber).padStart(2, "0")}
          </AppText>
          <AppText style={[s.floorBadgeLbl, { color: accent + "88" }]}>FLOOR</AppText>
        </View>

        {/* Jodi pair label */}
        <View style={s.rowCenter}>
          <AppText style={[s.rowLabel, { color: IVORY }]}>{group.jodiLabel}</AppText>
          <AppText style={s.rowSub}>
            Jodi Residence · {group.jodiArea ? `${group.jodiArea.toLocaleString()} sq.ft` : ""}
          </AppText>
        </View>

        {/* Right */}
        <View style={s.rowRight}>
          <AppText style={[s.arrow, { color: accent + "88" }]}>›</AppText>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Smart Living Floor Row — expand to show individual flats ─────────────────
function SmartFloorRow({
  group,
  accent,
  isExpanded,
  onToggle,
  onFlatPress,
  index,
}: {
  group: FloorGroup;
  accent: string;
  isExpanded: boolean;
  onToggle: () => void;
  onFlatPress: (flatId: string) => void;
  index: number;
}) {
  const tx = useRef(new Animated.Value(50)).current;
  const op = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(tx, { toValue: 0, duration: 360, delay: index * 50, useNativeDriver: true }),
      Animated.timing(op, { toValue: 1, duration: 300, delay: index * 50, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: isExpanded ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [isExpanded]);

  const rotateChevron = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "90deg"],
  });

  const flatCount = group.flats?.length ?? 0;

  return (
    <Animated.View style={{ transform: [{ translateX: tx }], opacity: op, marginBottom: 8 }}>
      {/* Floor header row */}
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => [
          s.row,
          s.rowNoBottomRadius,
          {
            borderColor:     isExpanded ? accent + "66" : (pressed ? accent + "66" : accent + "28"),
            backgroundColor: isExpanded ? accent + "1A" : (pressed ? accent + "12" : "rgba(15,12,8,0.75)"),
            marginBottom:    0,
            borderBottomWidth: isExpanded ? 0 : 1,
            borderBottomLeftRadius:  isExpanded ? 0 : 14,
            borderBottomRightRadius: isExpanded ? 0 : 14,
          },
        ]}
      >
        <View style={[s.rowAccent, { backgroundColor: accent, opacity: isExpanded ? 1 : 0.6 }]} />

        {/* Floor badge */}
        <View style={[s.floorBadge, { borderColor: accent + "44", backgroundColor: accent + "12" }]}>
          <AppText style={[s.floorBadgeNum, { color: accent }]}>
            {String(group.floorNumber).padStart(2, "0")}
          </AppText>
          <AppText style={[s.floorBadgeLbl, { color: accent + "88" }]}>FLOOR</AppText>
        </View>

        {/* Label */}
        <View style={s.rowCenter}>
          <AppText style={[s.rowLabel, { color: IVORY, fontSize: 16 }]}>
            Floor {group.floorNumber}
          </AppText>
          <AppText style={s.rowSub}>
            {flatCount} units · Smart Living
          </AppText>
        </View>

        {/* Right: count pill + rotating chevron */}
        <View style={s.rowRight}>
          <View style={[s.countPill, { borderColor: accent + "55", backgroundColor: accent + "18" }]}>
            <AppText style={[s.countText, { color: accent }]}>{flatCount}</AppText>
          </View>
          <Animated.Text style={[s.chevron, { color: accent, transform: [{ rotate: rotateChevron }] }]}>
            ›
          </Animated.Text>
        </View>
      </Pressable>

      {/* Expanded: individual flat chips */}
      {isExpanded && (
        <View style={[s.expandPanel, { borderColor: accent + "44", borderTopColor: accent + "22" }]}>
          <View style={s.chipGrid}>
            {group.flats?.map(flat => (
              <Pressable
                key={flat.flatId}
                onPress={() => onFlatPress(flat.flatId)}
                style={({ pressed }) => [
                  s.flatChip,
                  {
                    borderColor:     pressed ? accent : accent + "55",
                    backgroundColor: pressed ? accent + "30" : accent + "12",
                  },
                ]}
              >
                <AppText style={[s.chipLabel, { color: IVORY }]}>{flat.label}</AppText>
                {flat.area > 0 && (
                  <AppText style={s.chipArea}>{flat.area.toLocaleString()}</AppText>
                )}
              </Pressable>
            ))}
          </View>
          <AppText style={[s.expandHint, { color: accent + "66" }]}>
            Tap any unit to view details
          </AppText>
        </View>
      )}
    </Animated.View>
  );
}



// ─── Main Screen ──────────────────────────────────────────────────────────────
export function ApartmentCategoryScreen() {
  useTheme();
  const route      = useRoute<ApartmentCategoryRoute>();
  const navigation = useNavigation<CustomerInventoryNavigation>();
  const insets     = useSafeAreaInsets();

  const { categoryName } = route.params;
  const cfg    = CATEGORY_STYLE[categoryName] ?? { accent: GOLD, gradient: ["#1A1208", "#080806"] as [string, string] };
  const accent = cfg.accent;
  const isJodi = JODI_CATEGORIES.includes(categoryName);

  // Expanded floor for Smart Living accordion
  const [expandedFloor, setExpandedFloor] = useState<number | null>(null);

  // Blur overlay for Jodi nav transition
  const [blurred, setBlurred] = useState(false);

  const triggerBlurNav = useCallback((cb: () => void) => {
    setBlurred(true);
    setTimeout(() => {
      cb();
      setTimeout(() => setBlurred(false), 400);
    }, 250);
  }, []);

  function toggleFloor(floorNumber: number) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedFloor(prev => (prev === floorNumber ? null : floorNumber));
  }

  const { building: currentBuilding } = useCurrentBuilding();

  const { data: buildingOverview } = useQuery({
    queryKey: ["building", currentBuilding?.id],
    queryFn:  () => buildingsApi.overview(currentBuilding!.id),
    enabled:  !!currentBuilding?.id,
  });

  const category = buildingOverview?.flatCategories?.find(
    (c: any) => c.name.toLowerCase() === categoryName.toLowerCase()
  );

  const { data: flats, isPending } = useQuery({
    queryKey: ["flats", currentBuilding?.id, category?.id],
    queryFn:  () => flatsApi.search(currentBuilding!.id, { categoryId: category?.id }),
    enabled:  !!currentBuilding?.id && !!category?.id,
  });

  const floorGroups = useMemo(() => {
    if (!flats) return [];
    return buildFloorGroups(flats as any[], isJodi);
  }, [flats, isJodi]);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Blurred building background */}
      <Image 
        source={{ uri: S3_IMAGES.hero }} 
        style={[StyleSheet.absoluteFillObject, { opacity: 0.45 }]} 
        resizeMode="cover" 
        blurRadius={12} 
      />

      {/* Primary dark overlay to ensure readability */}
      <LinearGradient
        colors={["rgba(5,3,1,0.85)", "rgba(5,3,1,0.75)", "rgba(5,3,1,0.9)", "#050301"]}
        locations={[0, 0.3, 0.8, 1]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Category colour wash from top — subtle accent glow */}
      <LinearGradient
        colors={[cfg.gradient[0] + "88", "transparent"]}
        style={[StyleSheet.absoluteFillObject, { height: "30%" }]}
        pointerEvents="none"
      />

      {/* Blur when navigating (Jodi) or expanded (Smart) */}
      {(blurred || (!isJodi && expandedFloor !== null)) && (
        <BlurView
          intensity={blurred ? 30 : 18}
          tint="dark"
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
      )}

      {/* Header */}
      <View style={[s.header, { paddingTop: Math.max(insets.top, 48) + 12, borderBottomColor: accent + "18" }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[s.back, { backgroundColor: accent + "15", borderColor: accent + "33" }]}
        >
          <AppText style={{ color: accent, fontSize: 18 }}>←</AppText>
        </Pressable>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <AppText style={[s.catName, { color: IVORY }]}>{categoryName}</AppText>
          <AppText style={[s.catSub, { color: accent + "88" }]}>
            {isJodi ? "Jodi Residences" : "Smart Living Residences"} · 9 Anemone Heights
          </AppText>
        </View>
        <View style={[s.accentDot, { backgroundColor: accent, shadowColor: accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 8 }]} />
      </View>

      {/* Hero label — positioned below header */}
      <View style={[s.heroLabel, { paddingTop: Math.max(insets.top, 48) + 84 }]}>
        <View style={[s.heroBar, { backgroundColor: accent }]} />
        <View style={{ flex: 1 }}>
          <AppText style={s.heroTitle}>Available Residences</AppText>
          <AppText style={s.heroSub}>
            {isJodi
              ? "Tap a floor — each Jodi unit is two flats merged into one home"
              : "Tap a floor to expand and choose your unit"}
          </AppText>
        </View>
      </View>

      {/* Floor list */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop:        Math.max(insets.top, 48) + 160,
          paddingHorizontal: 16,
          paddingBottom:     insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Legend */}
        <View style={s.legend}>
          <View style={[s.legendPill, { borderColor: accent + "55", backgroundColor: accent + "14" }]}>
            <AppText style={[s.legendText, { color: accent }]}>
              {isJodi ? "⬡ JODI UNITS" : "◆ SINGLE UNITS"}
            </AppText>
          </View>
        </View>
        <View style={[s.rule, { backgroundColor: accent + "30" }]} />

        {/* Content */}
        {isPending || !buildingOverview ? (
          <View style={s.empty}>
            <AppText style={{ color: "rgba(250,246,239,0.4)", fontSize: 13 }}>Loading residences…</AppText>
          </View>
        ) : floorGroups.length === 0 ? (
          <View style={s.empty}>
            <AppText style={{ color: "rgba(250,246,239,0.3)", fontSize: 13 }}>No inventory found.</AppText>
          </View>
        ) : isJodi ? (
          // ── Jodi: single row per floor, navigate on tap ──
          floorGroups.map((group, i) => (
            <JodiRow
              key={`jodi-${group.floorNumber}-${group.jodiLabel}`}
              group={group}
              accent={accent}
              index={i}
              onPress={() =>
                triggerBlurNav(() =>
                  navigation.navigate("FlatDetails", { flatId: group.jodiIds![0] })
                )
              }
            />
          ))
        ) : (
          // ── Smart Living: accordion per floor ──
          floorGroups.map((group, i) => (
            <SmartFloorRow
              key={`smart-${group.floorNumber}`}
              group={group}
              accent={accent}
              index={i}
              isExpanded={expandedFloor === group.floorNumber}
              onToggle={() => toggleFloor(group.floorNumber)}
              onFlatPress={(flatId) =>
                triggerBlurNav(() =>
                  navigation.navigate("FlatDetails", { flatId })
                )
              }
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050301" },

  header: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 50,
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(5,3,1,0.92)",
  },
  back: {
    width: 40, height: 40, borderRadius: 12, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  catName: { fontSize: 20, fontWeight: "300", letterSpacing: 0.3 },
  catSub:  { fontSize: 10, letterSpacing: 0.4, marginTop: 2 },
  accentDot: { width: 8, height: 8, borderRadius: 4 },

  heroLabel: {
    position: "absolute", left: 16, right: 16, zIndex: 40,
    flexDirection: "row", alignItems: "flex-start", gap: 12,
  },
  heroBar:   { width: 3, borderRadius: 2, height: 44 },
  heroTitle: { color: IVORY, fontSize: 20, fontWeight: "300", letterSpacing: 0.2, marginBottom: 4 },
  heroSub:   { color: "rgba(250,246,239,0.45)", fontSize: 11, lineHeight: 16 },

  legend: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  legendPill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  legendText: { fontSize: 9, fontWeight: "700", letterSpacing: 1.2 },
  availLegend: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendStatusText: { color: "rgba(250,246,239,0.5)", fontSize: 9, letterSpacing: 0.4 },
  rule: { height: 1, marginBottom: 14 },

  // ── Shared row ──
  row: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderRadius: 16,
    marginBottom: 10, overflow: "hidden",
    paddingVertical: 16, paddingRight: 16,
  },
  rowNoBottomRadius: {},
  rowAccent: { width: 3, alignSelf: "stretch", marginRight: 12 },

  floorBadge: {
    borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6,
    marginRight: 12, minWidth: 48, alignItems: "center",
  },
  floorBadgeNum: { fontSize: 16, fontWeight: "700", letterSpacing: 0.5 },
  floorBadgeLbl: { fontSize: 7, letterSpacing: 1.2, marginTop: 1 },

  rowCenter: { flex: 1 },
  rowLabel:  { fontSize: 18, fontWeight: "300", letterSpacing: 0.4, marginBottom: 3 },
  rowSub:    { color: "rgba(250,246,239,0.4)", fontSize: 10, letterSpacing: 0.3 },
  rowRight:  { flexDirection: "row", alignItems: "center", gap: 8 },

  availPill: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderWidth: 1, borderRadius: 999,
    paddingHorizontal: 9, paddingVertical: 4,
  },
  availDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#4DC87A" },
  availText: { color: "#4DC87A", fontSize: 9, fontWeight: "600", letterSpacing: 0.5 },

  countPill: {
    borderWidth: 1, borderRadius: 999,
    paddingHorizontal: 9, paddingVertical: 3,
    minWidth: 28, alignItems: "center",
  },
  countText: { fontSize: 11, fontWeight: "700" },

  arrow:   { fontSize: 22, fontWeight: "200" },
  chevron: { fontSize: 22, fontWeight: "200" },

  // ── Expanded panel ──
  expandPanel: {
    borderWidth: 1,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: 14, borderBottomRightRadius: 14,
    overflow: "hidden",
    padding: 14,
    backgroundColor: "rgba(15,12,8,0.85)",
  },
  chipGrid: {
    flexDirection: "row", flexWrap: "wrap", gap: 10,
  },
  flatChip: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10,
    minWidth: 90,
  },
  chipDot:   { width: 6, height: 6, borderRadius: 3, backgroundColor: "#4DC87A" },
  chipLabel: { fontSize: 15, fontWeight: "300", letterSpacing: 0.3 },
  chipArea:  { color: "rgba(250,246,239,0.35)", fontSize: 9, marginLeft: 2 },
  expandHint: { fontSize: 9, letterSpacing: 0.5, marginTop: 12, textAlign: "center" },

  empty: { alignItems: "center", paddingVertical: 60 },
});
