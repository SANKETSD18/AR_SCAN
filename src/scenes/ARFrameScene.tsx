import React, { useState, useRef, useCallback } from 'react';
import {
  ViroARScene,
  ViroARImageMarker,
  ViroARTrackingTargets,
  ViroVideo,
  ViroNode,
  ViroAmbientLight,
} from '@reactvision/react-viro';
import {
  TARGET_PHYSICAL_WIDTH,
  VIDEO_WIDTH,
  VIDEO_HEIGHT,
  TARGET_IMAGE_ASSET,
  FRAME_VIDEO_ASSET,
} from '../arConfig';

// Target registration
ViroARTrackingTargets.createTargets({
  frameTarget: {
    source: TARGET_IMAGE_ASSET,
    orientation: 'Up',
    physicalWidth: TARGET_PHYSICAL_WIDTH,
  },
});

export interface TrackingDebugInfo {
  status: string;
  distance: string;
  position: string;
  trackingMethod: string;
}

interface ARFrameSceneProps {
  onTrackingUpdate?: (isTracking: boolean, debugInfo?: TrackingDebugInfo) => void;
}

const ARFrameScene: React.FC<ARFrameSceneProps> = ({ onTrackingUpdate }) => {
  const [isDetected, setIsDetected] = useState(false);
  const anchorLostTimer = useRef<any>(null);

  const handleAnchorFound = useCallback((anchor: any) => {
    if (anchorLostTimer.current) {
      clearTimeout(anchorLostTimer.current);
      anchorLostTimer.current = null;
    }

    const pos = anchor?.position || [0, 0, 0];
    const dist = Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]).toFixed(2);

    const debugInfo: TrackingDebugInfo = {
      status: 'LOCKED',
      distance: `${dist}m`,
      position: `X:${pos[0].toFixed(2)} Y:${pos[1].toFixed(2)} Z:${pos[2].toFixed(2)}`,
      trackingMethod: anchor?.trackingMethod || 'tracking',
    };

    console.log('🎯 Anchor Found:', JSON.stringify(anchor));
    setIsDetected(true);
    onTrackingUpdate?.(true, debugInfo);
  }, [onTrackingUpdate]);

  const handleAnchorUpdated = useCallback((anchor: any) => {
    if (anchorLostTimer.current) {
      clearTimeout(anchorLostTimer.current);
      anchorLostTimer.current = null;
    }

    const pos = anchor?.position || [0, 0, 0];
    const dist = Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]).toFixed(2);

    const debugInfo: TrackingDebugInfo = {
      status: 'TRACKING',
      distance: `${dist}m`,
      position: `X:${pos[0].toFixed(2)} Y:${pos[1].toFixed(2)} Z:${pos[2].toFixed(2)}`,
      trackingMethod: anchor?.trackingMethod || 'tracking',
    };

    setIsDetected(true);
    onTrackingUpdate?.(true, debugInfo);
  }, [onTrackingUpdate]);

  const handleAnchorRemoved = useCallback(() => {
    if (anchorLostTimer.current) {
      clearTimeout(anchorLostTimer.current);
    }

    anchorLostTimer.current = setTimeout(() => {
      setIsDetected(false);
      onTrackingUpdate?.(false, {
        status: 'LOST / SEARCHING',
        distance: '--',
        position: '--',
        trackingMethod: 'none',
      });
    }, 1500);
  }, [onTrackingUpdate]);

  return (
    <ViroARScene>
      <ViroAmbientLight color="#ffffff" intensity={1000} />

      <ViroARImageMarker
        target="frameTarget"
        onAnchorFound={handleAnchorFound}
        onAnchorUpdated={handleAnchorUpdated}
        onAnchorRemoved={handleAnchorRemoved}
      >
        {/*
          X-rotation -90 lays video flat onto the image marker plane.
          scale applies metric width & height (aspect ratio ~1.33: 1086x1448)
        */}
        <ViroNode position={[0, 0, 0]} rotation={[-90, 0, 0]}>
          <ViroVideo
            source={FRAME_VIDEO_ASSET}
            loop={true}
            paused={!isDetected}
            scale={[VIDEO_WIDTH, VIDEO_HEIGHT, 1]}
            position={[0, 0, 0]}
          />
        </ViroNode>
      </ViroARImageMarker>
    </ViroARScene>
  );
};

export default ARFrameScene;
