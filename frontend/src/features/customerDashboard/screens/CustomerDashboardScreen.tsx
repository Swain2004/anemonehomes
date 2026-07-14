import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View, Image, StyleSheet, Pressable,
  useWindowDimensions, Platform, StatusBar, Alert, Linking,
} from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { Video, ResizeMode } from "expo-av";
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withDelay, withSpring,
  FadeIn, FadeInDown, FadeInUp,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText } from "@/components/ui/AppText";
import { useTheme } from "@/theme";
import type { CustomerInventoryNavigation } from "@/navigation/types/CustomerInventoryStackTypes";
import { S3_IMAGES, S3_VIDEOS } from "@/config/s3Assets";
const GOLD = "#C9A76A";
const IVORY = "#FAF6EF";

// ─── Responsive helpers ───────────────────────────────────────────────────────
function getBreakpoint(w: number) {
  if (w >= 1400) return "tv";
  if (w >= 1024) return "laptop";
  if (w >= 600)  return "tablet";
  return "mobile";
}

function rScale(w: number) {
  // scale factor relative to 390px base (iPhone 14)
  return Math.min(w / 390, 2.2);
}

// ─── Category config ──────────────────────────────────────────────────────────
const HOTSPOTS = [
  {
    id: "imperial", label: "Imperial",     tower: "Tower 2",   floors: "Floors 12–18",
    color: "#C9A76A", cat: "Imperial",
    side: "left" as const, dotDx: 0.34, dotDy: 0.28, lblDy: 0.10,
  },
  {
    id: "smart",    label: "Smart Living", tower: "All Towers", floors: "Floors 3–10",
    color: "#E5C99A", cat: "Smart Living",
    side: "left" as const, dotDx: 0.53, dotDy: 0.48, lblDy: 0.46,
  },
  {
    id: "palacia",  label: "Palacia",      tower: "Tower 3",   floors: "Floors 12–18",
    color: "#4DC87A", cat: "Palacia",
    side: "right" as const, dotDx: 0.58, dotDy: 0.28, lblDy: 0.42,
  },
  {
    id: "majestic", label: "Majestic",     tower: "Tower 1",   floors: "Floors 12–18",
    color: "#6ABFC9", cat: "Majestic",
    side: "right" as const, dotDx: 0.70, dotDy: 0.10, lblDy: 0.08,
  },
];

// ─── Pulsing beacon ───────────────────────────────────────────────────────────
function Beacon({ color, delay = 0, size = 26 }: { color: string; delay?: number; size?: number }) {
  const s1 = useSharedValue(1), o1 = useSharedValue(0.7);
  const s2 = useSharedValue(1), o2 = useSharedValue(0.3);
  useEffect(() => {
    s1.value = withDelay(delay, withRepeat(withSequence(withTiming(2.8,{duration:1100}), withTiming(1,{duration:1100})),-1));
    o1.value = withDelay(delay, withRepeat(withSequence(withTiming(0,{duration:1100}), withTiming(0.7,{duration:1100})),-1));
    s2.value = withDelay(delay+400, withRepeat(withSequence(withTiming(4.5,{duration:1500}), withTiming(1,{duration:1500})),-1));
    o2.value = withDelay(delay+400, withRepeat(withSequence(withTiming(0,{duration:1500}), withTiming(0.3,{duration:1500})),-1));
  }, []);
  const a1 = useAnimatedStyle(() => ({ transform:[{scale:s1.value}], opacity:o1.value }));
  const a2 = useAnimatedStyle(() => ({ transform:[{scale:s2.value}], opacity:o2.value }));
  const r = size * 0.27;
  return (
    <View style={{width:size,height:size,alignItems:"center",justifyContent:"center"}}>
      <Animated.View style={[{position:"absolute",width:r*2,height:r*2,borderRadius:r,borderWidth:1.5,borderColor:color+"88"},a2]}/>
      <Animated.View style={[{position:"absolute",width:r*2,height:r*2,borderRadius:r,borderWidth:1.5,borderColor:color},a1]}/>
      <View style={{width:r*0.65,height:r*0.65,borderRadius:r,backgroundColor:color}}/>
    </View>
  );
}

// ─── Label card ───────────────────────────────────────────────────────────────
function LabelCard({
  h, onPress, delay, cardW, scale,
}: {
  h: typeof HOTSPOTS[0]; onPress:()=>void; delay:number; cardW:number; scale:number;
}) {
  const sc = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform:[{scale:sc.value}] }));
  const fs = (n: number) => Math.round(n * scale);

  return (
    <Animated.View entering={FadeIn.duration(500).delay(delay)} style={anim}>
      <Pressable
        onPressIn={()=>{ sc.value=withSpring(0.93,{damping:20}); }}
        onPressOut={()=>{ sc.value=withSpring(1,{damping:16}); }}
        onPress={onPress}
      >
        <View style={[lc.card, {borderColor:h.color+"44", width:cardW}]}>
          <View style={[StyleSheet.absoluteFillObject,{backgroundColor:"rgba(6,4,2,0.88)",borderRadius:10}]}/>
          <View style={[lc.tint,{backgroundColor:h.color+"0E"}]}/>
          <View style={[lc.stripe,{backgroundColor:h.color}]}/>
          <View style={lc.body}>
            <AppText style={[lc.name,{color:h.color,fontSize:fs(9.5)}]}>{h.label.toUpperCase()}</AppText>
            <View style={[lc.div,{backgroundColor:h.color+"22"}]}/>
            <AppText style={[lc.floors,{fontSize:fs(9)}]}>{h.floors}</AppText>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const lc = StyleSheet.create({
  card: {
    borderWidth:1, borderRadius:10, overflow:"hidden",
    ...Platform.select({
      ios:{shadowColor:"#000",shadowOffset:{width:0,height:6},shadowOpacity:0.7,shadowRadius:14},
      android:{elevation:12},
    }),
  },
  stripe: { height:2.5 },
  tint: { position:"absolute",top:0,left:0,right:0,bottom:0,borderRadius:10 },
  body: { padding:9, paddingTop:7 },
  name: { fontWeight:"700", letterSpacing:1.2, marginBottom:3 },
  tower: { color:"rgba(250,246,239,0.50)" },
  div: { height:0.5, marginVertical:5 },
  floors: { color:"rgba(250,246,239,0.50)" },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export function CustomerDashboardScreen() {
  useTheme();
  const navigation = useNavigation<CustomerInventoryNavigation>();
  const { width:W, height:H } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const bp    = getBreakpoint(W);
  const scale = rScale(W);

  // ── Responsive sizing ──────────────────────────────────────────────────────
  const HDR_H   = insets.top + (bp === "mobile" ? 52 : 72);
  const uiScale = Math.min(scale, 1.8);
  
  // Card label width scales with screen
  const LBL_W   = Math.round(115 * uiScale);
  const LBL_H   = Math.round(LBL_W * 0.58);

  // Bottom panel height — measured from layout
  const [panelH, setPanelH] = useState(bp === "mobile" ? 130 : 150);
  const onPanelLayout = useCallback((e: any) => {
    setPanelH(e.nativeEvent.layout.height);
  }, []);

  // Image area = space between header and panel
  const IMG_H = H - HDR_H - panelH;

  // ── Rendered Image Dimensions for "contain" ──
  const imgNativeW = 1024;
  const imgNativeH = 1536;
  const imgScale = Math.min(W / imgNativeW, IMG_H / imgNativeH);
  const renderedW = imgNativeW * imgScale;
  const renderedH = imgNativeH * imgScale;
  const offsetX = (W - renderedW) / 2;
  const offsetY = (IMG_H - renderedH) / 2;

  // Left/right card column X (in dark margins, padded from screen edge)
  const PAD    = bp === "mobile" ? 6 : (bp === "tablet" ? 16 : 40);
  const LEFT_X = PAD;
  const RIGHT_X = W - LBL_W - PAD;

  // Beacon size scales with screen
  const BCN_SIZE = Math.round(26 * uiScale);

  function cardTop(h: typeof HOTSPOTS[0]) {
    // Align cards vertically with the rendered image
    return HDR_H + offsetY + h.lblDy * renderedH;
  }
  function beaconXY(h: typeof HOTSPOTS[0]) {
    // Position beacons exactly over the contained image features
    return { 
      x: offsetX + h.dotDx * renderedW, 
      y: HDR_H + offsetY + h.dotDy * renderedH 
    };
  }
  function lineAnchor(h: typeof HOTSPOTS[0]) {
    const cy = cardTop(h) + LBL_H * 0.44;
    return {
      x: h.side === "left" ? LEFT_X + LBL_W : RIGHT_X,
      y: cy,
    };
  }

  function navigate(id: string) {
    const h = HOTSPOTS.find(x => x.id === id);
    if (!h) return;
    navigation.navigate("ApartmentCategory", { categoryName: h.cat });
  }

  // Responsive font sizes
  const fs = (n: number) => Math.round(n * uiScale);

  return (
    <View style={sc.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent"/>

      {/* ── 3D Building Video Background ── */}
      <Animated.View entering={FadeIn.duration(1200)}
        style={{position:"absolute", top:0, left:0, right:0, bottom:0}}>
        <Video
          source={{ uri: S3_VIDEOS.building3d }}
          style={{width:"100%",height:"100%"}}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay
          isLooping
          isMuted
          posterSource={{ uri: S3_IMAGES.hero }}
          usePoster
        />
        {/* Dark vignette overlay for depth */}
        <LinearGradient
          colors={["rgba(0,10,30,0.35)", "transparent", "rgba(5,3,1,0.80)", "#050301"]}
          locations={[0, 0.30, 0.80, 1]}
          style={StyleSheet.absoluteFillObject} pointerEvents="none"
        />
      </Animated.View>

      {/* Video Tour Button */}
      <Animated.View
        entering={FadeIn.delay(800)}
        style={{
          position: "absolute",
          left: W / 2 - 82,
          bottom: panelH + 20,
          width: 164,
          zIndex: 30,
        }}
      >
        <Pressable
          onPress={() => {
            Linking.openURL(S3_VIDEOS.mainVideo).catch(() =>
              Alert.alert("Error", "Could not open video.")
            );
          }}
          style={({ pressed }) => [
            sc.videoBtn,
            {
              opacity: pressed ? 0.85 : 1,
              borderColor: "rgba(201, 167, 106, 0.4)",
              backgroundColor: "rgba(10, 7, 4, 0.85)",
            }
          ]}
        >
          <View style={[sc.playIconWrap, { backgroundColor: "rgba(201, 167, 106, 0.2)" }]}>
            <AppText style={{ color: GOLD, fontSize: 13, marginLeft: 2 }}>▶</AppText>
          </View>
          <View>
            <AppText style={{ color: IVORY, fontSize: 10, fontWeight: "700", letterSpacing: 0.5 }}>VIDEO TOUR</AppText>
            <AppText style={{ color: GOLD, fontSize: 8, letterSpacing: 0.3 }}>9 Anemone Heights</AppText>
          </View>
        </Pressable>
      </Animated.View>

      {/* Header */}
      <Animated.View entering={FadeInDown.duration(600).delay(80)}
        style={[sc.header,{paddingTop:insets.top+10}]}>
        <View style={[sc.logoPill,{width:40*Math.min(scale,1.3),height:40*Math.min(scale,1.3),borderRadius:10*Math.min(scale,1.3)}]}>
          <Image source={{ uri: S3_IMAGES.logo }} style={{width:34,height:22}} resizeMode="contain"/>
        </View>
        <View style={{marginLeft:10,flex:1}}>
          <AppText style={[sc.brand,{fontSize:fs(11)}]}>9 ANEMONE HEIGHTS</AppText>
          <AppText style={[sc.brandSub,{fontSize:fs(9)}]}>Interactive Property Explorer</AppText>
        </View>
        <View style={sc.badge}>
          <AppText style={[sc.badgeTxt,{fontSize:fs(7.5)}]}>LUXURY RESIDENCES</AppText>
        </View>
      </Animated.View>

      {/* Bottom panel — auto-height, measured via onLayout */}
      <Animated.View entering={FadeInUp.duration(600).delay(200)}
        onLayout={onPanelLayout}
        style={[sc.panel,{paddingBottom: insets.bottom + (Platform.OS === "ios" ? 100 : 80)}]}>
        <View style={sc.hairline}/>
        <AppText style={[sc.panelH1,{fontSize:fs(bp==="mobile"?18:24), lineHeight:fs(bp==="mobile"?24:30), marginBottom: fs(4)}]}>Choose Your</AppText>
        <AppText style={[sc.panelH1,{fontSize:fs(bp==="mobile"?18:24),color:GOLD, lineHeight:fs(bp==="mobile"?24:30), marginBottom: fs(10)}]}>Residence</AppText>

        {/* Category cards grid */}
        <View style={sc.catGrid}>
          {HOTSPOTS.map((h, i) => (
            <Animated.View key={h.id} entering={FadeInUp.duration(400).delay(300 + i * 80)} style={{ width: "48%" }}>
              <Pressable
                onPress={() => navigate(h.id)}
                style={({ pressed }) => [
                  sc.catCard,
                  {
                    borderColor: pressed ? h.color : h.color + "44",
                    backgroundColor: pressed ? h.color + "18" : "rgba(15,12,8,0.85)",
                  },
                ]}
              >
                <View style={[sc.catAccent, { backgroundColor: h.color }]} />
                <View style={{ flex: 1 }}>
                  <AppText style={[sc.catName, { color: h.color }]} numberOfLines={1}>{h.label}</AppText>
                  <AppText style={sc.catFloors}>{h.floors}</AppText>
                </View>
                <AppText style={{ color: h.color + "88", fontSize: 16 }}>›</AppText>
              </Pressable>
            </Animated.View>
          ))}
        </View>

        {/* Decorative segment bar */}
        <View style={[sc.segBar,{marginTop:fs(10)}]}>
          {HOTSPOTS.map((h,i)=>(
            <View key={h.id} style={[sc.seg,{backgroundColor:h.color,opacity:0.3+i*0.1}]}/>
          ))}
        </View>
      </Animated.View>


    </View>
  );
}

const sc = StyleSheet.create({
  root: { flex:1, backgroundColor:"#071428" },
  header: {
    position:"absolute", top:0, left:0, right:0, zIndex:30,
    flexDirection:"row", alignItems:"center", paddingHorizontal:16, paddingBottom:10,
  },
  logoPill: {
    overflow:"hidden", backgroundColor:"rgba(10,7,4,0.85)",
    borderWidth:1, borderColor:"rgba(201,167,106,0.35)",
    alignItems:"center", justifyContent:"center",
  },
  brand: { color:GOLD, fontWeight:"700", letterSpacing:1.4 },
  brandSub: { color:"rgba(250,246,239,0.35)", letterSpacing:0.3, marginTop:1 },
  badge: {
    borderWidth:1, borderColor:"rgba(201,167,106,0.25)", borderRadius:999,
    paddingHorizontal:9, paddingVertical:4, backgroundColor:"rgba(0,0,0,0.50)",
  },
  badgeTxt: { color:GOLD+"70", fontWeight:"700", letterSpacing:1.6 },
  panel: {
    position:"absolute", bottom:0, left:0, right:0, zIndex:28,
    backgroundColor:"#050301", paddingHorizontal:18, paddingTop:14,
  },
  hairline: { height:1, backgroundColor:"rgba(201,167,106,0.22)", marginBottom:12 },
  panelRow: { flexDirection:"row", alignItems:"flex-start" },
  panelH1: { color:IVORY, fontWeight:"300", letterSpacing:0.2 },
  panelSub: { color:"rgba(201,167,106,0.45)", letterSpacing:0.9, marginTop:5 },
  dots: { gap:8, paddingLeft:12, alignItems:"flex-start" },
  dotRow: { flexDirection:"row", alignItems:"center", gap:6 },
  dot: {},
  dotLabel: { fontWeight:"600", letterSpacing:0.8 },
  segBar: { flexDirection:"row", gap:3, height:2 },
  seg: { flex:1, borderRadius:1 },
  videoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  playIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  catCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    width: "100%",
  },
  catAccent: {
    width: 3,
    height: 28,
    borderRadius: 2,
  },
  catName: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  catFloors: {
    fontSize: 10,
    color: "rgba(250,246,239,0.45)",
    marginTop: 2,
  },
});
