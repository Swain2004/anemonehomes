import React, { useEffect, useRef } from "react";
import { 
  View, ScrollView, Image, StyleSheet, 
  Dimensions, Alert, Linking, StatusBar, Pressable, Animated 
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFlatDetail } from "@/features/inventory/hooks/useInventory";
import { S3_IMAGES, S3_FLOORPLANS, S3_DOCUMENTS, S3_VIDEOS, S3_CATEGORY_VIDEOS } from "@/config/s3Assets";
import { staggerEntrance } from "@/theme/animations";

const { width: W, height: H } = Dimensions.get("window");

function formatPrice(price: string | number) {
  const value = typeof price === "string" ? parseFloat(price) : price;
  if (!value) return "Price on Request";
  return `₹${(value / 100000).toFixed(1)}L`;
}

export function FlatDetailsScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radii } = useTheme();
  
  const { flatId } = route.params;
  const { data: flat, isLoading } = useFlatDetail(flatId);

  // Animations
  const heroAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isLoading && flat) {
      staggerEntrance([heroAnim, contentAnim, actionsAnim], { staggerMs: 120 }).start();
    }
  }, [isLoading, flat]);

  if (isLoading) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <SkeletonLoader height={H * 0.45} borderRadius={0} />
        <View style={{ padding: spacing.xl, gap: spacing.lg }}>
           <SkeletonLoader width={120} height={16} />
           <SkeletonLoader width={200} height={36} />
           <SkeletonLoader width={150} height={28} />
           
           <View style={{ marginTop: spacing.xl }}>
             <SkeletonLoader height={160} borderRadius={radii.lg} />
           </View>
        </View>
      </View>
    );
  }

  if (!flat) {
    return (
       <View style={[styles.root, { backgroundColor: colors.background }]}>
         <EmptyState
            title="Residence Not Found"
            subtitle="The details for this residence could not be loaded."
            actionLabel="GO BACK"
            onAction={() => navigation.goBack()}
         />
       </View>
    );
  }

  const categoryName = flat.flatCategory?.name || "Majestic";
  const isJodi = ["Imperial", "Majestic", "Palacia"].includes(categoryName);
  const displayTitle = isJodi ? `Jodi Unit` : `Flat ${flat.flatNumber}`;
  const displaySub = isJodi ? `${flat.flatNumber} & ${parseInt(flat.flatNumber)+1}` : `Individual Residence`;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ── Background ── */}
      <View style={StyleSheet.absoluteFillObject}>
        {flat.images?.[0]?.url ? (
          <Image source={{ uri: flat.images[0].url }} style={styles.bgImage} resizeMode="cover" />
        ) : (
          <Image source={{ uri: S3_IMAGES.hero }} style={[styles.bgImage, { opacity: 0.3 }]} resizeMode="cover" />
        )}
      </View>

      <LinearGradient
        colors={["transparent", "rgba(10,10,10,0.85)", colors.background]}
        locations={[0, 0.4, 0.7]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      <LinearGradient
        colors={[colors.accent + "33", "transparent"]}
        style={[StyleSheet.absoluteFillObject, { height: "50%" }]}
        pointerEvents="none"
      />

      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 10, borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.back, { backgroundColor: colors.surfaceAlt, borderColor: colors.borderSubtle }]}
        >
          <AppText color={colors.textPrimary} style={{ fontSize: 18 }}>←</AppText>
        </Pressable>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <AppText variant="h3" color={colors.textPrimary}>{categoryName}</AppText>
          <AppText variant="micro" color={colors.textTertiary}>
            9 Anemone Heights
          </AppText>
        </View>
        <View style={[styles.accentDot, { backgroundColor: colors.accent }]} />
      </View>

      {/* ── Content ── */}
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 80, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingHorizontal: spacing.xl }}>
          
          {/* Title Area */}
          <Animated.View style={{ marginTop: spacing.lg, marginBottom: spacing.xl, opacity: heroAnim, transform: [{ translateY: heroAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: spacing.xs }}>
              <AppText variant="label" color={colors.accent}>
                {categoryName}
              </AppText>
            </View>

            <AppText variant="hero" color={colors.textPrimary}>{displayTitle}</AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }}>{displaySub}</AppText>

            <AppText variant="h1" color={colors.textPrimary} style={{ marginTop: spacing.md }}>
              {formatPrice(flat.price)}
            </AppText>
          </Animated.View>

          {/* Details Card */}
          <Animated.View style={{ opacity: contentAnim, transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
            <AppCard variant="glass" style={{ padding: spacing.md }}>
              <DetailRow label="Floor" value={String(flat.floor?.floorNumber || "—")} colors={colors} />
              <View style={[styles.hairline, { backgroundColor: colors.borderSubtle }]} />
              <DetailRow label="Area" value={`${(flat.areaSqft || 0).toLocaleString()} sq.ft`} colors={colors} />
              <View style={[styles.hairline, { backgroundColor: colors.borderSubtle }]} />
              <DetailRow label="Configuration" value={flat.configuration ?? (isJodi ? "4 BHK" : "2 BHK")} colors={colors} />
            </AppCard>

            {/* Description */}
            {flat.description && (
              <View style={{ marginTop: spacing.xl }}>
                <AppText variant="h3" color={colors.textPrimary} style={{ marginBottom: spacing.sm }}>Description</AppText>
                <AppText variant="body" color={colors.textSecondary}>
                  {flat.description}
                </AppText>
              </View>
            )}
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View style={{ marginTop: spacing.xxl, gap: spacing.md, opacity: actionsAnim, transform: [{ translateY: actionsAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
            <AppText variant="h3" color={colors.textPrimary} style={{ marginBottom: spacing.xs }}>Documents & Media</AppText>

            <ActionButton 
              label="View Floor Plan" 
              icon="⛶"
              colors={colors}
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
              colors={colors}
              onPress={() => {
                const videoUrl = flat.videos?.[0]?.url || S3_CATEGORY_VIDEOS[categoryName] || S3_VIDEOS.mainVideo;
                Linking.openURL(videoUrl).catch(() => Alert.alert("Error", "Could not open video"));
              }} 
            />

            <ActionButton 
              label="Download Brochure" 
              icon="↓"
              colors={colors}
              onPress={() => {
                const BROCHURE_URL = S3_DOCUMENTS.brochure;
                Linking.openURL(BROCHURE_URL).catch(() =>
                  Alert.alert("Error", "Could not open the brochure.")
                );
              }} 
            />
          </Animated.View>

        </View>
      </ScrollView>
    </View>
  );
}

// ─── Subcomponents ────────────────────────────────────────────────────────────

function DetailRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={styles.detailRow}>
      <AppText variant="bodySmall" color={colors.textSecondary}>{label}</AppText>
      <AppText variant="h3" color={colors.textPrimary}>{value}</AppText>
    </View>
  );
}

function ActionButton({ label, icon, colors, onPress }: { label: string; icon: string; colors: any; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        {
          borderColor: pressed ? colors.accent : colors.borderSubtle,
          backgroundColor: pressed ? colors.accent + "11" : colors.surfaceAlt,
        }
      ]}
    >
      <View style={[styles.actionIconWrap, { backgroundColor: colors.accent + "1A" }]}>
        <AppText color={colors.accent} style={{ fontSize: 14 }}>{icon}</AppText>
      </View>
      <AppText variant="label" color={colors.textPrimary}>{label}</AppText>
    </Pressable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  bgImage: { width: "100%", height: "100%" },
  
  header: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 50,
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(10,10,10,0.85)",
  },
  back: {
    width: 40, height: 40, borderRadius: 12, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  accentDot: { width: 8, height: 8, borderRadius: 4 },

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

