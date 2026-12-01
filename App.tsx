import React, { useState, useEffect, useCallback } from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { ViroARSceneNavigator } from '@reactvision/react-viro';
import * as ScreenOrientation from 'expo-screen-orientation';
import ARFrameScene from './src/scenes/ARFrameScene';
import FullscreenVideoPlayer from './src/components/FullscreenVideoPlayer';
import ScanOverlay from './src/components/ScanOverlay';

export default function App() {
  const [hasScanned, setHasScanned] = useState(false);

  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch((err) => {
      console.warn('Orientation lock error:', err);
    });
  }, []);

  const handleTargetFound = useCallback(() => {
    setHasScanned(true);
  }, []);

  const handleReset = useCallback(() => {
    setHasScanned(false);
  }, []);

  const renderARScene = useCallback(
    () => <ARFrameScene onTargetFound={handleTargetFound} />,
    [handleTargetFound]
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden={hasScanned} />
      {Platform.OS === 'android' && (
        <NavigationBar style="light" hidden={hasScanned} />
      )}
      {hasScanned ? (
        <FullscreenVideoPlayer onScanAgain={handleReset} />
      ) : (
        <>
          <ViroARSceneNavigator
            autofocus
            initialScene={{ scene: renderARScene }}
            style={styles.arView}
          />
          <ScanOverlay />
        </>
      )}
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
