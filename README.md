# AR Scan

An Expo SDK 58 / React Native app that recognizes one image using ViroReact (ARCore on Android, ARKit on iOS), then plays a looping portrait video across the screen.

## How it works

1. Open the app and allow camera access.
2. Point the camera at the configured target image.
3. The first image detection closes the AR scanner and starts fullscreen video playback automatically.
4. Move the image or phone away: playback continues without any tracking requirement.
5. Tap **Scan Again** (or Android Back) to stop the player and start a fresh scan.

The app stays in portrait, hides the system bars during playback, and loops the video until you scan again. Backgrounding the app pauses playback; returning resumes the same player without another scan.

AR is used for recognition. The video is a separate `expo-video` view, so image tracking loss cannot pause, hide, or restart it. The old image-plane video geometry and live diagnostic HUD have been removed.

## Setup

Install Node.js and Bun, then:

```sh
git clone https://github.com/SANKETSD18/AR_SCAN.git
cd AR_SCAN
bun install
```

Add the final assets (these files are intentionally ignored by Git):

| Asset | Location |
| --- | --- |
| Image to recognize | `assets/target-image.png` |
| Portrait video to play | `assets/frame-video.mp4` |

The repository does not include these files. Add both before starting or bundling the app. Use a detailed, distinctive image and a 9:16 MP4 video. An H.264 video with AAC audio is a practical cross-platform choice.

Paths and the printed image width are configured in `src/arConfig.ts`:

```ts
export const TARGET_IMAGE_ASSET = require('../assets/target-image.png');
export const FRAME_VIDEO_ASSET = require('../assets/frame-video.mp4');
export const TARGET_PHYSICAL_WIDTH = 0.14; // 14 cm
```

Only detection needs the physical image measurement. The target image can have a different aspect ratio from the video. Video uses `contentFit="cover"` to fill portrait displays without stretching; screens with a different aspect ratio may crop the edges. Change it to `"contain"` in `FullscreenVideoPlayer.tsx` if the complete video must remain visible with black bars.

## Run on a physical device

ViroReact requires a native development build; it does not run in Expo Go or a web browser. Adding `expo-video` and `expo-navigation-bar` requires rebuilding an existing development client once.

With the Android SDK / Android Studio installed and an ARCore-compatible phone connected with USB debugging enabled:

```sh
bunx expo run:android
```

For an ARKit-capable iPhone with Xcode and signing configured:

```sh
bunx expo run:ios --device
```

Expo generates the ignored native directories from `app.json`. Use a physical device to verify image recognition. After installing the development build, start Metro with:

```sh
bunx expo start --dev-client
```

## Cloud test builds

If Android Studio or Xcode is not installed, use the configured EAS profiles to build in the cloud:

```sh
bunx eas-cli login
bunx eas-cli build --platform android --profile preview
bunx eas-cli build --platform ios --profile preview
```

The `preview` profile produces an Android APK or an iPhone internal-distribution build with the image and video bundled, so Metro is not required after installation. An iPhone cloud build requires a paid Apple Developer account and registration of the test device during signing setup. Android testing does not require a Google Play developer account.

For a development client with live JavaScript updates, use `--profile development` instead, then run `bunx expo start --dev-client` after installing it.

`.easignore` includes `assets/target-image.png` and `assets/frame-video.mp4` in cloud builds even though Git ignores them. It excludes the duplicate originals in `Refrences/`.

## Checks

```sh
bun run typecheck
bun run lint
bun test
```

The regression tests mock the native AR and video modules. They cover one-time detection, scanner/player switching, late anchor callbacks, player cleanup, rescanning, loading/error UI, and background/foreground playback. They do not verify native camera recognition or video decoding.

After adding the real assets, test on a device:

- Scan the correct image: the video should start automatically in portrait fullscreen.
- Hide the image and move the phone: the video should keep playing.
- Let the video finish: it should loop.
- Rotate the phone: the app should remain in portrait.
- Tap Scan Again and scan once more: a new video should start from the beginning.
- Background and reopen the app: playback should resume without scanning again.

## License

MIT.
