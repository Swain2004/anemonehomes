import React, { useRef, useEffect, useState } from "react";
import {
  View, FlatList, StyleSheet, Pressable, Animated, useWindowDimensions
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AdminSearchBar } from "@/components/admin/AdminSearchBar";
import { LuxuryButton } from "@/components/admin/LuxuryButton";
import { flatsApi, buildingsApi } from "@/api/endpoints";
import { AppCard } from "@/components/ui/AppCard";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";

const ACCENT = "#1E3A2F"; // Forest Green

interface Props { buildingId: string }

// ─── Grid Card ───────────────────────────────────────────────────────────────
function InventoryCard({ flat, index, width }: { flat: any; index: number; width: number }) {
  const { colors, spacing, radii, shadows } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 40, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, damping: 20, stiffness: 150, delay: index * 40, useNativeDriver: true }),
    ]).start();
  }, []);

  function hoverIn() { Animated.spring(scale, { toValue: 1.02, useNativeDriver: true }).start(); }
  function hoverOut() { Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start(); }

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale }], width, padding: 8 }}>
      <Pressable onPressIn={hoverIn} onPressOut={hoverOut} style={{ flex: 1 }}>
        <AppCard variant="glass" style={styles.cardInner}>
          <View style={styles.cardHeader}>
            <View style={[styles.statusIndicator, { backgroundColor: ACCENT }]} />
            <AppText variant="caption" color={colors.textSecondary} style={{ letterSpacing: 1 }}>
              {flat.flatCategory?.name?.toUpperCase() ?? "RESIDENCE"}
            </AppText>
          </View>
          
          <AppText variant="hero" color={colors.textPrimary} style={{ marginVertical: spacing.sm, fontSize: 32 }}>
            {flat.flatNumber}
          </AppText>
          
          <View style={[styles.detailsRow, { borderTopColor: colors.border }]}>
            <View>
              <AppText variant="caption" color={colors.textSecondary}>FLOOR</AppText>
              <AppText variant="h3">{flat.floor?.floorNumber ?? "—"}</AppText>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText variant="caption" color={colors.textSecondary}>AREA</AppText>
              <AppText variant="h3">{Number(flat.areaSqft).toLocaleString()} sq.ft</AppText>
            </View>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <LuxuryButton
              label="SELL RESIDENCE"
              accent={ACCENT}
              variant="fill"
              onPress={() => {/* booking workflow */}}
            />
          </View>
        </AppCard>
      </Pressable>
    </Animated.View>
  );
}

// ─── Module ──────────────────────────────────────────────────────────────────
export function InventoryModule({ buildingId }: Props) {
  const { colors, spacing, radii } = useTheme();
  const { width } = useWindowDimensions();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("");
  const [page, setPage] = useState(30);

  const { data: flats, isLoading } = useQuery({
    queryKey: ["flats", buildingId, "AVAILABLE"],
    queryFn: () => flatsApi.search(buildingId, { status: "AVAILABLE" }),
    enabled: !!buildingId,
  });

  const { data: overview } = useQuery({
    queryKey: ["building", buildingId],
    queryFn: () => buildingsApi.overview(buildingId),
    enabled: !!buildingId,
  });

  const categories: any[] = overview?.flatCategories ?? [];

  const filtered = (flats ?? []).filter((f: any) => {
    const matchSearch =
      !search ||
      f.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
      f.flatCategory?.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !catFilter || f.flatCategory?.id === catFilter;
    return matchSearch && matchCat;
  });

  const paginated = filtered.slice(0, page);

  // Calculate grid columns
  // Assuming side padding of spacing.lg (32*2 = 64)
  const availableWidth = width - 64;
  let numColumns = 1;
  if (width >= 1200) numColumns = 4;
  else if (width >= 900) numColumns = 3;
  else if (width >= 600) numColumns = 2;
  
  const cardWidth = availableWidth / numColumns;

  return (
    <View style={{ flex: 1 }}>
      {/* ── Header Controls ── */}
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, gap: spacing.md }}>
        <View style={{ flexDirection: width > 700 ? "row" : "column", justifyContent: "space-between", alignItems: width > 700 ? "center" : "stretch", gap: spacing.md }}>
          <View style={{ flex: 1, maxWidth: 400 }}>
            <AdminSearchBar value={search} onChangeText={setSearch} placeholder="Search properties…" accent={ACCENT} />
          </View>
          <View style={styles.statsStrip}>
            <View style={[styles.availDot, { backgroundColor: ACCENT }]} />
            <AppText variant="body" color={colors.textSecondary}>
              {filtered.length} Premium Residences Available
            </AppText>
          </View>
        </View>

        {/* Category Filter Chips */}
        {categories.length > 0 && (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ id: "", name: "All Residences" }, ...categories]}
            keyExtractor={(c) => c.id}
            contentContainerStyle={{ gap: 12 }}
            renderItem={({ item }) => {
              const isActive = catFilter === item.id;
              return (
                <Pressable onPress={() => setCatFilter(item.id)}>
                  <View
                    style={[
                      styles.chip,
                      {
                        borderColor: isActive ? ACCENT : colors.border,
                        backgroundColor: isActive ? ACCENT + "11" : colors.surface,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    <AppText variant="label" color={isActive ? ACCENT : colors.textSecondary}>
                      {item.name}
                    </AppText>
                  </View>
                </Pressable>
              );
            }}
          />
        )}
      </View>

      {/* ── Data Grid ── */}
      {isLoading ? (
        <View style={{ padding: spacing.lg, flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={{ width: cardWidth, padding: 8 }}>
              <SkeletonLoader height={240} borderRadius={radii.xl} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          key={numColumns} // Force re-render when columns change
          data={paginated}
          numColumns={numColumns}
          keyExtractor={(item: any) => item.id}
          renderItem={({ item, index }) => <InventoryCard flat={item} index={index} width={cardWidth} />}
          contentContainerStyle={{ paddingHorizontal: spacing.lg - 8, paddingBottom: 120 }}
          ListEmptyComponent={
            <EmptyState
              icon="🏢"
              title="No Residences Found"
              subtitle="No properties match your current search criteria."
            />
          }

          ListFooterComponent={
            paginated.length < filtered.length ? (
              <View style={{ padding: spacing.lg, alignItems: "center" }}>
                <LuxuryButton
                  label={`LOAD MORE (${filtered.length - paginated.length})`}
                  accent={ACCENT}
                  variant="outline"
                  onPress={() => setPage((p) => p + 30)}
                />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1 },
  statsStrip: { flexDirection: "row", alignItems: "center", gap: 8 },
  availDot: { width: 10, height: 10, borderRadius: 5 },
  emptyWrap: { paddingTop: 100 },
  
  cardInner: {
    flex: 1,
    borderWidth: 1,
    padding: 20,
    justifyContent: "space-between",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 16,
    marginTop: 8,
  },
});
