import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { TrackingDebugInfo } from '../scenes/ARFrameScene';

interface ScanOverlayProps {
  isTracking: boolean;
  debugInfo?: TrackingDebugInfo;
  onReset: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// Calculate a 3:4 portrait viewfinder frame on the screen
const FRAME_WIDTH = SCREEN_WIDTH * 0.72;
const FRAME_HEIGHT = FRAME_WIDTH * (1448 / 1086); // exact 4:3 image aspect ratio

const ScanOverlay: React.FC<ScanOverlayProps> = ({ isTracking, debugInfo, onReset }) => {
  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Top instruction header */}
      <View style={styles.topContainer} pointerEvents="none">
        <View style={[styles.statusBadge, isTracking ? styles.badgeSuccess : styles.badgeSearching]}>
          <Text style={styles.statusText}>
            {isTracking ? '🟢 VIDEO ATTACHED & PLAYING' : '🔍 SCANNER ACTIVE — ALIGN PHOTO'}
          </Text>
        </View>

        {/* Live on-screen debug panel */}
        <View style={styles.debugPanel}>
          <Text style={styles.debugTitle}>📊 AR Live Diagnostic</Text>
          <Text style={styles.debugRow}>Status: <Text style={styles.debugValue}>{debugInfo?.status || 'SEARCHING'}</Text></Text>
          <Text style={styles.debugRow}>Distance: <Text style={styles.debugValue}>{debugInfo?.distance || '--'}</Text></Text>
          <Text style={styles.debugRow}>Anchor Pos: <Text style={styles.debugValue}>{debugInfo?.position || '--'}</Text></Text>
          <Text style={styles.debugRow}>Target Aspect: <Text style={styles.debugValue}>3:4 (1086 x 1448)</Text></Text>
        </View>
      </View>

      {/* Center Guided Framing Box (Reticle / Viewfinder) */}
      {!isTracking && (
        <View style={styles.centerContainer} pointerEvents="none">
          <View style={[styles.reticleBox, { width: FRAME_WIDTH, height: FRAME_HEIGHT }]}>
            {/* 4 Corner Markers */}
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />

            <Text style={styles.reticleHint}>Fit photo inside this box</Text>
          </View>
        </View>
      )}

      {/* Bottom control buttons */}
      <View style={styles.bottomContainer} pointerEvents="box-none">
        {isTracking && (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={onReset}
            activeOpacity={0.8}
          >
            <Text style={styles.resetButtonText}>🔄 Scan Again</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingVertical: 45,
    paddingHorizontal: 16,
  },
  topContainer: {
    alignItems: 'center',
    gap: 10,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeSearching: {
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    borderColor: 'rgba(255, 200, 0, 0.8)',
  },
  badgeSuccess: {
    backgroundColor: 'rgba(0, 60, 0, 0.8)',
    borderColor: 'rgba(50, 255, 50, 0.8)',
  },
  statusText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  debugPanel: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    width: '100%',
  },
  debugTitle: {
    color: '#00e5ff',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  debugRow: {
    color: '#bbbbbb',
    fontSize: 11,
    fontFamily: 'monospace',
    marginVertical: 1,
  },
  debugValue: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  centerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticleBox: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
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
  reticleHint: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bottomContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  resetButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 26,
    paddingVertical: 12,
    borderRadius: 30,
    elevation: 8,
  },
  resetButtonText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ScanOverlay;
