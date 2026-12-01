import React, { useEffect } from 'react';
import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FRAME_VIDEO_ASSET } from '../arConfig';

interface FullscreenVideoPlayerProps {
  onScanAgain: () => void;
}

export default function FullscreenVideoPlayer({ onScanAgain }: FullscreenVideoPlayerProps) {
  // This player has no AR anchor dependency. Scan Again unmounts and releases it.
  const player = useVideoPlayer(FRAME_VIDEO_ASSET, (videoPlayer) => {
    videoPlayer.loop = true;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });

  useEffect(() => {
    if (AppState.currentState === 'active') {
      player.play();
    }

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        player.play();
      } else {
        player.pause();
      }
    });

    return () => subscription.remove();
  }, [player]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onScanAgain();
      return true;
    });
    return () => subscription.remove();
  }, [onScanAgain]);

  return (
    <View style={styles.container}>
      <VideoView
        player={player}
        style={styles.video}
        contentFit="cover"
        nativeControls={false}
        fullscreenOptions={{ enable: false }}
        allowsVideoFrameAnalysis={false}
      />

      {(status === 'idle' || status === 'loading') && (
        <View style={styles.message} pointerEvents="none">
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.messageText}>Loading video…</Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.message} pointerEvents="none">
          <Text style={styles.messageText}>Couldn&apos;t play this video.</Text>
          <Text style={styles.messageText}>Please try scanning again.</Text>
        </View>
      )}

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Scan again"
        style={styles.scanButton}
        onPress={onScanAgain}
        activeOpacity={0.8}
      >
        <Text style={styles.scanButtonText}>Scan Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  video: {
    ...StyleSheet.absoluteFill,
  },
  message: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
    gap: 12,
    paddingHorizontal: 24,
  },
  messageText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
  scanButton: {
    position: 'absolute',
    bottom: 48,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  scanButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
