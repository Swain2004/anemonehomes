import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { useTheme } from "@/theme";
import { S3_IMAGES } from "@/config/s3Assets";

export function BuildingHero({ width = 320, height = 420 }: { width?: number; height?: number }) {
  const { radii, colors } = useTheme();

  return (
    <View style={[{ width, height, borderRadius: radii.lg, overflow: "hidden", backgroundColor: colors.surfaceAlt }]}>
      <Image 
        source={{ uri: S3_IMAGES.infographic }} 
        style={StyleSheet.absoluteFillObject} 
        resizeMode="cover" 
      />
    </View>
  );
}
