import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  Image,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppButton } from "@/components/ui/AppButton";
import { useAuthStore } from "@/store/authStore";
import Animated, { FadeInDown, FadeInUp, Layout, FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { S3_IMAGES } from "@/config/s3Assets";

type Mode = "login" | "register";

export function LoginScreen() {
  const { colors, spacing, radii, shadows } = useTheme();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  
  // Responsive breakpoints
  const isWide = width >= 1024;
  const isTablet = width >= 768 && width < 1024;

  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await login(identifier, password);
      } else {
        if (!email && !mobile) throw new Error("Please provide an email or mobile number.");
        await register({ name, email: email || undefined, mobile: mobile || undefined, password });
      }
    } catch (e: any) {
      const fallback = mode === "login"
        ? "Unable to sign in. Please check your details."
        : "Unable to create your account. Please try again.";
      setError(e?.response?.data?.message || e?.message || fallback);
    } finally {
      setLoading(false);
    }
  }

  const field = (key: string) => [
    styles.input,
    {
      borderColor: focused === key ? colors.accent : colors.border,
      color: colors.textPrimary,
      backgroundColor: focused === key ? colors.surface : colors.background,
      borderRadius: radii.md,
      shadowColor: focused === key ? colors.accent : "transparent",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: focused === key ? 4 : 0,
    },
  ];

  const inputProps = (key: string) => ({
    placeholderTextColor: colors.textSecondary,
    onFocus: () => setFocused(key),
    onBlur: () => setFocused(null),
  });

  const FormContent = (
    <Animated.View layout={Layout.springify().damping(24).stiffness(120)}>
      {mode === "register" && (
        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <AppText variant="caption" color={colors.textSecondary} style={styles.fieldLabel}>
            FULL NAME
          </AppText>
          <TextInput placeholder="Your full name" value={name} onChangeText={setName} style={field("name")} {...inputProps("name")} />
        </Animated.View>
      )}

      {mode === "login" ? (
        <Animated.View entering={FadeInDown.duration(500).delay(150)}>
          <AppText variant="caption" color={colors.textSecondary} style={styles.fieldLabel}>
            EMAIL OR MOBILE
          </AppText>
          <TextInput placeholder="you@example.com" value={identifier} onChangeText={setIdentifier} autoCapitalize="none" keyboardType="email-address" style={field("identifier")} {...inputProps("identifier")} />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInDown.duration(500).delay(200)}>
          <AppText variant="caption" color={colors.textSecondary} style={styles.fieldLabel}>
            EMAIL ADDRESS
          </AppText>
          <TextInput placeholder="you@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={field("email")} {...inputProps("email")} />
          <AppText variant="caption" color={colors.textSecondary} style={styles.fieldLabel}>
            MOBILE (OPTIONAL)
          </AppText>
          <TextInput placeholder="+91 00000 00000" value={mobile} onChangeText={setMobile} autoCapitalize="none" keyboardType="phone-pad" style={field("mobile")} {...inputProps("mobile")} />
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.duration(500).delay(mode === "login" ? 250 : 350)}>
        <AppText variant="caption" color={colors.textSecondary} style={styles.fieldLabel}>
          PASSWORD
        </AppText>
        <TextInput placeholder="••••••••" value={password} onChangeText={setPassword} secureTextEntry style={field("password")} {...inputProps("password")} />
      </Animated.View>

      {error && (
        <Animated.View entering={FadeInDown}>
          <AppText variant="caption" color="#D35446" style={{ marginTop: spacing.md }}>
            {error}
          </AppText>
        </Animated.View>
      )}

      <Animated.View entering={FadeInUp.duration(600).delay(450)} style={{ marginTop: spacing.xl }}>
        <AppButton label={mode === "login" ? "Sign In" : "Create Account"} onPress={handleSubmit} loading={loading} />
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(600).delay(550)}>
        <Pressable onPress={() => switchMode(mode === "login" ? "register" : "login")} style={styles.footerLink}>
          <AppText variant="body" color={colors.textSecondary} center>
            {mode === "login" ? "Don't have an account? " : "Already registered? "}
            <AppText variant="body" color={colors.accent}>
              {mode === "login" ? "Create one" : "Sign in"}
            </AppText>
          </AppText>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );

  const FormPanel = (
    <View style={[styles.formPanel, isWide && { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.formScroll, { paddingHorizontal: isWide ? "15%" : spacing.xl, paddingBottom: insets.bottom + 40, paddingTop: isWide ? 0 : 40 }]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(800)}>
            {!isWide && (
              <View style={styles.mobileLogoWrap}>
                <Image source={{ uri: S3_IMAGES.logo }} style={styles.mobileLogo} resizeMode="contain" />
              </View>
            )}
            {isWide && (
              <AppText variant="label" color={colors.accent} style={{ marginBottom: spacing.sm }}>
                WELCOME
              </AppText>
            )}
            <AppText variant="hero" style={{ marginBottom: spacing.xs, color: colors.textPrimary }}>
              {mode === "login" ? "Sign In" : "Register"}
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginBottom: spacing.xl, maxWidth: 320 }}>
              {mode === "login" ? "Enter your details to access your premium residence." : "Join the exclusive community of 9 Anemone Heights."}
            </AppText>
          </Animated.View>

          {FormContent}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );

  // Split screen for desktop, blurred overlapping card for mobile/tablet
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Background Hero */}
      <Animated.View entering={FadeIn.duration(1200)} style={StyleSheet.absoluteFill}>
        <ImageBackground source={{ uri: S3_IMAGES.building }} style={styles.heroBg} imageStyle={{ resizeMode: "cover" }}>
          {isWide ? (
            <LinearGradient colors={["rgba(10,10,10,0.8)", "rgba(10,10,10,0.1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          ) : (
            <LinearGradient colors={["rgba(10,10,10,0.2)", "rgba(10,10,10,0.8)"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
          )}
        </ImageBackground>
      </Animated.View>

      <View style={[styles.container, isWide ? { flexDirection: "row" } : { flexDirection: "column" }]}>
        {/* Left Side (Photography Text) */}
        <View style={[isWide ? styles.heroTextWide : styles.heroTextMobile, { paddingTop: insets.top + (isWide ? 100 : 60) }]}>
          <Animated.View entering={FadeInDown.duration(1000).delay(300)}>
            {isWide && <Image source={{ uri: S3_IMAGES.logo }} style={styles.desktopLogo} resizeMode="contain" />}
            <AppText variant="label" color={colors.accent} style={{ marginBottom: spacing.md, letterSpacing: 2 }}>
              OWN THE EXTRAORDINARY
            </AppText>
            <AppText variant="hero" color="#FFFFFF" style={[styles.heroHeadline, { fontSize: isWide ? 56 : 36, lineHeight: isWide ? 64 : 44 }]}>
              A residence above{'\n'}the ordinary.
            </AppText>
          </Animated.View>
        </View>

        {/* Right Side / Bottom (Form) */}
        {isWide ? (
          <Animated.View entering={FadeIn.duration(1000)} style={[styles.formContainerWide, shadows.glass]}>
            {FormPanel}
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInUp.duration(800).delay(400)} style={styles.formContainerMobile}>
            <BlurView intensity={Platform.OS === 'ios' ? 80 : 100} tint="light" style={[StyleSheet.absoluteFill, { borderRadius: radii.xl }]} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(250,247,242,0.85)", borderRadius: radii.xl, borderWidth: 1, borderColor: "rgba(255,255,255,0.4)" }]} />
            {FormPanel}
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  heroBg: { flex: 1 },
  container: { flex: 1, zIndex: 10 },
  
  heroTextWide: {
    flex: 1.1,
    paddingHorizontal: "8%",
    justifyContent: "center",
  },
  heroTextMobile: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "flex-start",
  },
  desktopLogo: { width: 140, height: 90, borderRadius: 12, marginBottom: 40 },
  heroHeadline: { maxWidth: 500, fontWeight: "300" },

  formContainerWide: {
    flex: 0.9,
    maxWidth: 600,
    height: "100%",
  },
  formContainerMobile: {
    flex: 2,
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 32,
    overflow: "hidden",
  },

  formPanel: { flex: 1 },
  formScroll: { flexGrow: 1, justifyContent: "center" },

  mobileLogoWrap: { alignItems: "center", marginBottom: 32 },
  mobileLogo: { width: 100, height: 64, borderRadius: 8 },

  fieldLabel: { marginBottom: 8, marginTop: 16 },
  input: {
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
  },

  footerLink: { marginTop: 32 },
});
