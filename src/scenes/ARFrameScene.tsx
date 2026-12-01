import React, { useCallback, useEffect, useRef } from 'react';
import {
  ViroARScene,
  ViroARImageMarker,
  ViroARTrackingTargets,
} from '@reactvision/react-viro';
import { TARGET_IMAGE_ASSET, TARGET_PHYSICAL_WIDTH } from '../arConfig';

ViroARTrackingTargets.createTargets({
  frameTarget: {
    source: TARGET_IMAGE_ASSET,
    orientation: 'Up',
    physicalWidth: TARGET_PHYSICAL_WIDTH,
  },
});

interface ARFrameSceneProps {
  onTargetFound: () => void;
}

export default function ARFrameScene({ onTargetFound }: ARFrameSceneProps) {
  const hasDetected = useRef(false);

  useEffect(() => {
    hasDetected.current = false;
    return () => {
      // Ignore native callbacks arriving after the scanner has closed.
      hasDetected.current = true;
    };
  }, []);

  const handleAnchorFound = useCallback(() => {
    if (hasDetected.current) {
      return;
    }

    hasDetected.current = true;
    onTargetFound();
  }, [onTargetFound]);

  return (
    <ViroARScene>
      <ViroARImageMarker target="frameTarget" onAnchorFound={handleAnchorFound} />
    </ViroARScene>
  );
}
