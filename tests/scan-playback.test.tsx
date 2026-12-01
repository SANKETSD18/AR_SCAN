/// <reference types="bun" />
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';
import React, { act, useEffect, useState } from 'react';
import { create, type ReactTestRenderer } from 'react-test-renderer';

type NativeProps = Record<string, unknown>;
type PlayerStatus = 'idle' | 'loading' | 'readyToPlay' | 'error';
type MockPlayer = ReturnType<typeof makePlayer>;

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const makePlayer = () => ({
  loop: false,
  currentTime: 0,
  status: 'readyToPlay' as PlayerStatus,
  play: mock(() => {}),
  pause: mock(() => {}),
  release: mock(() => {}),
});
const players: MockPlayer[] = [];
const appStateListeners = new Set<(state: string) => void>();
const backListeners = new Set<() => boolean>();
const statusListeners = new Set<(status: PlayerStatus) => void>();
const lockAsync = mock(() => Promise.resolve());

mock.module('react-native', () => ({
  View: 'View',
  Text: 'Text',
  TouchableOpacity: 'TouchableOpacity',
  ActivityIndicator: 'ActivityIndicator',
  Platform: { OS: 'android' },
  StyleSheet: {
    create: <T,>(styles: T) => styles,
    absoluteFill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
  AppState: {
    currentState: 'active',
    addEventListener: (_event: string, listener: (state: string) => void) => {
      appStateListeners.add(listener);
      return { remove: () => appStateListeners.delete(listener) };
    },
  },
  BackHandler: {
    addEventListener: (_event: string, listener: () => boolean) => {
      backListeners.add(listener);
      return { remove: () => backListeners.delete(listener) };
    },
  },
}));
mock.module('expo-status-bar', () => ({ StatusBar: 'StatusBar' }));
mock.module('expo-navigation-bar', () => ({ NavigationBar: 'NavigationBar' }));
mock.module('expo-screen-orientation', () => ({
  lockAsync,
  OrientationLock: { PORTRAIT_UP: 'PORTRAIT_UP' },
}));
mock.module('@reactvision/react-viro', () => ({
  ViroARSceneNavigator: ({ initialScene }: { initialScene: { scene: React.ComponentType } }) => {
    const Scene = initialScene.scene;
    return <Scene />;
  },
  ViroARScene: 'ViroARScene',
  ViroARImageMarker: 'ViroARImageMarker',
  ViroARTrackingTargets: { createTargets: mock(() => {}) },
}));
mock.module('../src/arConfig', () => ({
  TARGET_IMAGE_ASSET: 1,
  FRAME_VIDEO_ASSET: 2,
  TARGET_PHYSICAL_WIDTH: 0.14,
}));
mock.module('expo-video', () => ({
  VideoView: 'VideoView',
  useVideoPlayer: (_source: number, setup: (player: MockPlayer) => void) => {
    const [player] = useState(() => {
      const instance = makePlayer();
      setup(instance);
      players.push(instance);
      return instance;
    });
    useEffect(() => () => player.release(), [player]);
    return player;
  },
}));
mock.module('expo', () => ({
  useEvent: (player: MockPlayer) => {
    const [status, setStatus] = useState(player.status);
    useEffect(() => {
      statusListeners.add(setStatus);
      return () => { statusListeners.delete(setStatus); };
    }, []);
    return { status };
  },
}));

const { default: App } = await import('../App');
const { default: ARFrameScene } = await import('../src/scenes/ARFrameScene');
let renderer: ReactTestRenderer;

async function render(element: React.ReactElement) {
  await act(async () => { renderer = create(element); });
}

function findHost(type: string) {
  return renderer.root.findAll((node) => (node.type as unknown) === type);
}

function hostProps(type: string): NativeProps {
  return findHost(type)[0]!.props;
}

async function scan() {
  const onAnchorFound = hostProps('ViroARImageMarker').onAnchorFound as () => void;
  await act(async () => { onAnchorFound(); });
  return onAnchorFound;
}

async function scanAgain() {
  await act(async () => {
    (hostProps('TouchableOpacity').onPress as () => void)();
  });
}

beforeEach(() => {
  players.length = 0;
  lockAsync.mockClear();
});

afterEach(async () => {
  if (renderer) {
    await act(async () => renderer.unmount());
  }
  expect(appStateListeners.size).toBe(0);
  expect(backListeners.size).toBe(0);
  expect(statusListeners.size).toBe(0);
});

describe('scan once and play fullscreen', () => {
  test('locks portrait and waits for the image before creating a player', async () => {
    await render(<App />);
    expect(lockAsync).toHaveBeenCalledWith('PORTRAIT_UP');
    expect(findHost('ViroARImageMarker')).toHaveLength(1);
    expect(findHost('VideoView')).toHaveLength(0);
    expect(players).toHaveLength(0);
  });

  test('detects only once per mounted scanner and ignores callbacks after unmount', async () => {
    const onTargetFound = mock(() => {});
    await render(<ARFrameScene onTargetFound={onTargetFound} />);
    const onAnchorFound = await scan();
    await act(async () => { onAnchorFound(); onAnchorFound(); });
    expect(onTargetFound).toHaveBeenCalledTimes(1);
    await act(async () => renderer.unmount());
    onAnchorFound();
    expect(onTargetFound).toHaveBeenCalledTimes(1);
  });

  test('closes AR on detection and keeps the same looping player after late tracking events', async () => {
    await render(<App />);
    const oldAnchorFound = await scan();
    const player = players[0]!;
    expect(findHost('ViroARScene')).toHaveLength(0);
    expect(findHost('VideoView')).toHaveLength(1);
    expect(player.loop).toBe(true);
    expect(player.play).toHaveBeenCalledTimes(1);
    expect(hostProps('VideoView').contentFit).toBe('cover');
    expect(hostProps('StatusBar').hidden).toBe(true);
    expect(hostProps('NavigationBar').hidden).toBe(true);
    player.currentTime = 18;
    await act(async () => { oldAnchorFound(); oldAnchorFound(); });
    expect(players).toHaveLength(1);
    expect(player.currentTime).toBe(18);
    expect(player.pause).not.toHaveBeenCalled();
    expect(player.release).not.toHaveBeenCalled();
  });

  test('Scan Again releases the video, restores scanning, and ignores old scene callbacks', async () => {
    await render(<App />);
    const oldAnchorFound = await scan();
    const firstPlayer = players[0]!;
    await scanAgain();
    expect(firstPlayer.release).toHaveBeenCalledTimes(1);
    expect(findHost('ViroARImageMarker')).toHaveLength(1);
    expect(findHost('VideoView')).toHaveLength(0);
    expect(hostProps('StatusBar').hidden).toBe(false);
    expect(hostProps('NavigationBar').hidden).toBe(false);
    await act(async () => { oldAnchorFound(); });
    expect(findHost('VideoView')).toHaveLength(0);
    await scan();
    expect(players).toHaveLength(2);
    expect(players[1]!.currentTime).toBe(0);
    expect(players[1]!.play).toHaveBeenCalledTimes(1);
  });

  test('background pauses and foreground resumes the same player without another scan', async () => {
    await render(<App />);
    await scan();
    const player = players[0]!;
    player.currentTime = 12;
    await act(async () => {
      appStateListeners.forEach((listener) => listener('background'));
    });
    expect(player.pause).toHaveBeenCalledTimes(1);
    await act(async () => {
      appStateListeners.forEach((listener) => listener('active'));
    });
    expect(player.play).toHaveBeenCalledTimes(2);
    expect(player.currentTime).toBe(12);
    expect(players).toHaveLength(1);
    expect(findHost('ViroARImageMarker')).toHaveLength(0);
  });

  test('Android Back stops playback and returns to the scanner', async () => {
    await render(<App />);
    await scan();
    await act(async () => {
      expect([...backListeners][0]!()).toBe(true);
    });
    expect(findHost('VideoView')).toHaveLength(0);
    expect(findHost('ViroARImageMarker')).toHaveLength(1);
    expect(players[0]!.release).toHaveBeenCalledTimes(1);
  });

  test('shows loading and error messages while keeping Scan Again available', async () => {
    await render(<App />);
    await scan();
    await act(async () => {
      statusListeners.forEach((listener) => listener('loading'));
    });
    expect(findHost('ActivityIndicator')).toHaveLength(1);
    await act(async () => {
      statusListeners.forEach((listener) => listener('error'));
    });
    expect(findHost('ActivityIndicator')).toHaveLength(0);
    expect(findHost('Text').some((node) => node.props.children.includes("Couldn't play"))).toBe(true);
    await scanAgain();
    expect(findHost('ViroARImageMarker')).toHaveLength(1);
  });
});
