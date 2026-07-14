import React, { useRef, useEffect, useState } from "react";
import { View, FlatList, StyleSheet, Pressable, Animated, useWindowDimensions } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AdminSearchBar } from "@/components/admin/AdminSearchBar";
import { LuxuryButton } from "@/components/admin/LuxuryButton";
import { SaleDetailsPopup } from "./SaleDetailsPopup";
import { flatsApi } from "@/api/endpoints";
import { AppCard } from "@/components/ui/AppCard";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";

const ACCENT = "#8C6A45"; // Bronze

interface Props { buildingId: string }

function formatPrice(price: string | number) {
  const val = typeof price === "string" ? parseFloat(price) : price;
  if (!val || isNaN(val)) return "—";
  return `₹${(val / 100000).toFixed(1)}L`;
}

// ─── Grid Card ───────────────────────────────────────────────────────────────
function SalesCard({ flat, index, width, onView }: { flat: any; index: number; width: number; onView: () => void }) {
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

          <View style={[styles.detailsRow, { borderTopColor: colors.border, paddingBottom: 16 }]}>
            <View>
              <AppText variant="caption" color={colors.textSecondary}>CUSTOMER</AppText>
              <AppText variant="h3" numberOfLines={1}>{flat.booking?.customer?.name ?? "—"}</AppText>
            </View>
          </View>
          
          <View style={[styles.detailsRow, { borderTopColor: colors.border }]}>
            <View>
              <AppText variant="caption" color={colors.textSecondary}>AMOUNT PAID</AppText>
              <AppText variant="h3" color={ACCENT}>{formatPrice(flat.booking?.amountPaid ?? flat.price)}</AppText>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText variant="caption" color={colors.textSecondary}>AREA</AppText>
              <AppText variant="h3">{Number(flat.areaSqft).toLocaleString()} sq.ft</AppText>
            </View>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <LuxuryButton
              label="VIEW RECORD"
              accent={ACCENT}
              variant="outline"
              onPress={onView}
            />
          </View>
        </AppCard>
      </Pressable>
    </Animated.View>
  );
}

// ─── Module ──────────────────────────────────────────────────────────────────
export function SalesModule({ buildingId }: Props) {
  const { colors, spacing, radii } = useTheme();
  const { width } = useWindowDimensions();
  const [search, setSearch] = useState("");
  const [selectedFlatId, setSelectedFlatId] = useState<string | null>(null);
  const [page, setPage] = useState(30);

  const { data: flats, isLoading } = useQuery({
    queryKey: ["flats", buildingId, "SOLD"],
    queryFn: () => flatsApi.search(buildingId, { status: "SOLD" }),
    enabled: !!buildingId,
  });

  const filtered = (flats ?? []).filter((f: any) => {
    if (!search) return true;
    return (
      f.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
      f.flatCategory?.name?.toLowerCase().includes(search.toLowerCase()) ||
      f.booking?.customer?.name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const paginated = filtered.slice(0, page);

  // Calculate grid columns
  const availableWidth = width - 64;
  let numColumns = 1;
  if (width >= 1200) numColumns = 4;
  else if (width >= 900) numColumns = 3;
  else if (width >= 600) numColumns = 2;
  
  const cardWidth = availableWidth / numColumns;

  return (
    <View style={{ flex: 1 }}>
      {/* ── Controls ── */}
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, gap: spacing.md }}>
        <View style={{ flexDirection: width > 700 ? "row" : "column", justifyContent: "space-between", alignItems: width > 700 ? "center" : "stretch", gap: spacing.md }}>
          <View style={{ flex: 1, maxWidth: 400 }}>
            <AdminSearchBar value={search} onChangeText={setSearch} placeholder="Search properties or customers…" accent={ACCENT} />
          </View>
          <View style={styles.statsStrip}>
            <View style={[styles.soldDot, { backgroundColor: ACCENT }]} />
            <AppText variant="body" color={colors.textSecondary}>
              {filtered.length} Properties Sold
            </AppText>
          </View>
        </View>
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
          renderItem={({ item, index }) => (
            <SalesCard flat={item} index={index} width={cardWidth} onView={() => setSelectedFlatId(item.id)} />
          )}
          contentContainerStyle={{ paddingHorizontal: spacing.lg - 8, paddingBottom: 120 }}
          ListEmptyComponent={
            <EmptyState
              icon="💳"
              title="No Sales Found"
              subtitle="No sold units match your current search criteria."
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

      {/* ── Sale details popup ── */}
      {selectedFlatId && (
        <SaleDetailsPopup
          flatId={selectedFlatId}
          onClose={() => setSelectedFlatId(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  statsStrip: { flexDirection: "row", alignItems: "center", gap: 8 },
  soldDot: { width: 10, height: 10, borderRadius: 5 },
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
