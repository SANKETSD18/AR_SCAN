import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';

export default function ScanOverlay() {
  const { width, height } = useWindowDimensions();
  const frameWidth = Math.min(width * 0.7, height * 0.5 * (9 / 16));

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.header}>
        <Text style={styles.title}>Scan your image</Text>
        <Text style={styles.description}>
          Point the camera at the target image to start the video.
        </Text>
      </View>

      <View style={styles.viewfinder}>
        <View style={[styles.frame, { width: frameWidth, height: frameWidth * (16 / 9) }]}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>
      </View>

      <Text style={styles.hint}>
        Scan once. The video will keep playing when you move the image away.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    paddingTop: 72,
    paddingBottom: 56,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    padding: 16,
    borderRadius: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '700',
  },
  description: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
  viewfinder: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#00e5ff',
  },
  topLeft: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 10,
  },
  topRight: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 10,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 10,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 10,
  },
  hint: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    padding: 16,
    borderRadius: 12,
  },
});
