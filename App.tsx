import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ViroARSceneNavigator } from '@reactvision/react-viro';
import * as ScreenOrientation from 'expo-screen-orientation';
import ARFrameScene, { TrackingDebugInfo } from './src/scenes/ARFrameScene';
import ScanOverlay from './src/components/ScanOverlay';

export default function App() {
  const [isTracking, setIsTracking] = useState(false);
  const [debugInfo, setDebugInfo] = useState<TrackingDebugInfo | undefined>();
  const [sceneKey, setSceneKey] = useState(0);

  // Strict Portrait Lock
  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch((err) => {
      console.warn('Orientation lock error:', err);
    });
  }, []);

  const handleTrackingUpdate = useCallback((tracking: boolean, info?: TrackingDebugInfo) => {
    setIsTracking(tracking);
    if (info) {
      setDebugInfo(info);
    }
  }, []);

  const handleReset = useCallback(() => {
    setIsTracking(false);
    setDebugInfo(undefined);
    setSceneKey((prev) => prev + 1);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ViroARSceneNavigator
        key={sceneKey}
        autofocus={true}
        initialScene={{
          scene: () => <ARFrameScene onTrackingUpdate={handleTrackingUpdate} />,
        }}
        style={styles.arView}
      />
      <ScanOverlay
        isTracking={isTracking}
        debugInfo={debugInfo}
        onReset={handleReset}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  arView: {
    flex: 1,
  },
});
