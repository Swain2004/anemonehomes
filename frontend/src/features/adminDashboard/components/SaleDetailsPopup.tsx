import React, { useRef, useEffect } from "react";
import {
  Modal, View, ScrollView, Pressable, Animated,
  StyleSheet, useWindowDimensions, Platform,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { flatsApi } from "@/api/endpoints";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";


const ACCENT = "#8C6A45"; // Bronze

interface Props { flatId: string; onClose: () => void }

function DetailRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
      <AppText variant="caption" color={colors.textSecondary} style={{ flex: 1, letterSpacing: 0.5 }}>{label}</AppText>
      <AppText variant="body" style={{ flex: 1.5, textAlign: "right" }}>{value}</AppText>
    </View>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={{ marginTop: 24 }}>
      <View style={[styles.sectionHeader, { borderLeftColor: ACCENT }]}>
        <AppText variant="label" color={ACCENT}>{title}</AppText>
      </View>
      {children}
    </View>
  );
}

export function SaleDetailsPopup({ flatId, onClose }: Props) {
  const { colors, spacing, radii, shadows } = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const { data: flat, isLoading } = useQuery({
    queryKey: ["flat", flatId],
    queryFn: () => flatsApi.detail(flatId),
  });

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.95)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(backdropOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, damping: 20, stiffness: 200, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  function dismiss() {
    Animated.parallel([
      Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(cardScale, { toValue: 0.98, duration: 250, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(onClose);
  }

  const CARD_W = Math.min(W * 0.92, 560);

  return (
    <Modal transparent animationType="none" visible statusBarTranslucent onRequestClose={dismiss}>
      <Pressable style={StyleSheet.absoluteFill} onPress={dismiss}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: backdropOpacity }]}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(10,10,10,0.6)" }]} />
        </Animated.View>
      </Pressable>

      <View style={styles.centerer} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.card,
            shadows.glass,
            {
              width: CARD_W,
              maxHeight: H * 0.88,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.xl,
              opacity: cardOpacity,
              transform: [{ scale: cardScale }],
            },
          ]}
        >
          {/* Header stripe */}
          <LinearGradient
            colors={[ACCENT, "#5A442C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.headerStripe, { borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl }]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="label" color="rgba(250,246,239,0.7)">SALE RECORD</AppText>
              <AppText variant="h1" color="#FAF6EF" style={{ marginTop: 4 }}>
                {isLoading ? "Loading…" : flat?.flatNumber ?? flatId}
              </AppText>
            </View>
            <Pressable onPress={dismiss} style={styles.closeBtn}>
              <AppText variant="label" color="rgba(250,246,239,0.9)" style={{ fontSize: 16 }}>✕</AppText>
            </Pressable>
          </LinearGradient>

          <ScrollView
            contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxl }}
            showsVerticalScrollIndicator={false}
          >
            {isLoading ? (
              <View style={{ gap: spacing.lg, marginTop: spacing.xl }}>
                <SkeletonLoader height={24} width="40%" />
                <SkeletonLoader height={24} width="80%" />
                <SkeletonLoader height={24} width="60%" />
                <View style={{ marginTop: spacing.xl }} />
                <SkeletonLoader height={24} width="50%" />
                <SkeletonLoader height={24} width="70%" />
              </View>
            ) : flat ? (

              <>
                {/* ── Flat overview ── */}
                <Section title="FLAT DETAILS" colors={colors}>
                  <DetailRow label="Flat Number" value={flat.flatNumber} colors={colors} />
                  <DetailRow label="Category" value={flat.flatCategory?.name ?? "—"} colors={colors} />
                  <DetailRow label="Floor" value={String(flat.floor?.floorNumber ?? "—")} colors={colors} />
                  <DetailRow label="Area" value={`${Number(flat.areaSqft).toLocaleString()} sq.ft`} colors={colors} />
                  <DetailRow label="Configuration" value={flat.configuration ?? "—"} colors={colors} />
                  <DetailRow label="Price" value={flat.price ? `₹${(Number(flat.price) / 100000).toFixed(1)}L` : "—"} colors={colors} />
                </Section>

                {/* ── Customer info ── */}
                <Section title="CUSTOMER INFORMATION" colors={colors}>
                  <DetailRow label="Customer Name" value={flat.booking?.customer?.name ?? "—"} colors={colors} />
                  <DetailRow label="Email" value={flat.booking?.customer?.email ?? "—"} colors={colors} />
                  <DetailRow label="Mobile" value={flat.booking?.customer?.mobile ?? "—"} colors={colors} />
                  <DetailRow label="Booking Date" value={flat.booking?.createdAt ? new Date(flat.booking.createdAt).toLocaleDateString() : "—"} colors={colors} />
                </Section>

                {/* ── Payment details ── */}
                <Section title="PAYMENT DETAILS" colors={colors}>
                  <DetailRow label="Total Amount" value={flat.price ? `₹${(Number(flat.price) / 100000).toFixed(1)}L` : "—"} colors={colors} />
                  <DetailRow label="Amount Paid" value={flat.booking?.amountPaid ? `₹${(Number(flat.booking.amountPaid) / 100000).toFixed(1)}L` : "—"} colors={colors} />
                  <DetailRow label="Balance" value="—" colors={colors} />
                  <DetailRow label="Payment Status" value={flat.booking?.paymentStatus ?? "—"} colors={colors} />
                </Section>

                {/* ── Documents ── */}
                <Section title="DOCUMENTS" colors={colors}>
                  {["Sale Agreement", "Payment Receipts", "Identity Proof", "NOC"].map((doc) => (
                    <View key={doc} style={[styles.docRow, { borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.background }]}>
                      <AppText variant="body" color={colors.textPrimary} style={{ flex: 1 }}>{doc}</AppText>
                      <AppText variant="caption" color={ACCENT} style={{ letterSpacing: 0.5 }}>VIEW PDF →</AppText>
                    </View>
                  ))}
                </Section>
              </>
            ) : (
              <AppText variant="body" color={colors.textSecondary} center style={{ marginTop: 40 }}>
                Record not found.
              </AppText>
            )}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centerer: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16 },
  card: {
    borderWidth: 1,
    overflow: "hidden",
  },
  headerStripe: { flexDirection: "row", alignItems: "center", padding: 32 },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  sectionHeader: { borderLeftWidth: 3, paddingLeft: 12, marginBottom: 16 },
  detailRow: {
    flexDirection: "row", paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  docRow: {
    flexDirection: "row", alignItems: "center",
    padding: 16, marginBottom: 12, borderWidth: 1,
  },
});
