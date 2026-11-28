# AR Frame Scanner (React Native + Expo + ViroReact)

A mobile Augmented Reality (AR) application built with **React Native**, **Expo SDK 58**, **Bun**, and **ViroReact (`@reactvision/react-viro`)**.

The app scans a physical photo frame (or screen image) using AR image tracking and overlays a seamless video playback directly on top of the detected frame with 1:1 edge alignment and live diagnostic telemetry.

---

## 📸 Key Features

- **Marker-Based Image Tracking:** Uses ARCore (Android) / ARKit (iOS) via `@reactvision/react-viro`.
- **Zero-Latency Local Video Overlay:** Video plays instantly anchored directly onto the physical image plane.
- **Orientation Locked to Portrait:** Forced portrait mode via `expo-screen-orientation` and config plugins to match portrait video format.
- **Dynamic Targeting Viewfinder (Reticle):** 4-corner guided frame on camera screen with exact 3:4 aspect ratio to assist the user in framing the target.
- **Live On-Screen Diagnostic HUD:** Real-time feedback showing:
  - Tracking status (`SEARCHING` ➔ `TRACKING` ➔ `LOCKED`)
  - Real-world metric distance from camera to frame (in meters)
  - Anchor coordinates `[X, Y, Z]`
- **Anti-Flicker Debounce:** 1.5-second grace period on tracking loss to prevent video jitter caused by minor hand tremors or light reflections.
- **Central Asset Config:** All target images, video files, and dimension calibrations are maintained in a single clean config file: `src/arConfig.ts`.

---

## 🛠 Prerequisites

Make sure the following tools are installed on your machine:
- **Node.js** (v18+ or v22+)
- **Bun** (v1.0+) — Run `npm install -g bun` or see [bun.sh](https://bun.sh)
- **Android Studio** with Android SDK, Platform Tools (`adb`), and build-tools configured in your environment `PATH`.
- **Physical Device:** Real Android phone with **Google Play Services for AR (ARCore)** installed. *(Note: Emulators/Simulators do not support AR camera image tracking).*

---

## 🚀 Setup & Installation (New PC / Fresh Clone)

### 1. Clone the Repository
```bash
git clone https://github.com/SANKETSD18/AR_SCAN.git
cd AR_SCAN
```

### 2. Install Dependencies
```bash
bun install
```

### 3. Add Media Assets
Because large video files (>100MB) are ignored from Git, place your media assets in the `assets/` directory:
- Place your target photo at: `assets/target-image.png`
- Place your video file at: `assets/frame-video.mp4`

*(If your file names or paths differ, simply update them in `src/arConfig.ts`).*

---

## ⚙️ Configuration (`src/arConfig.ts`)

To customize the target image, video file, or frame dimensions, open `src/arConfig.ts`:

```typescript
// 1. Assets
export const TARGET_IMAGE_ASSET = require('../assets/target-image.png');
export const FRAME_VIDEO_ASSET = require('../assets/frame-video.mp4');

// 2. Physical Measurements (in meters)
// Measured width of your physical photo frame (e.g., 0.14 = 14 cm)
export const TARGET_PHYSICAL_WIDTH = 0.14;

// Aspect Ratio (Height / Width = 1448 / 1086 = 1.3333 ~ 4:3)
export const TARGET_ASPECT_RATIO = 1448 / 1086;
```

---

## 📱 Running on Device (Android)

1. Enable **Developer Options** and **USB Debugging** on your Android phone.
2. Connect your phone to your PC via USB cable. Verify connection:
   ```bash
   adb devices
   ```
3. Generate native project files and launch the app:
   ```bash
   # Prebuild native Android project
   bunx expo prebuild --clean

   # Build and deploy to connected Android phone
   bunx expo run:android
   ```

---

## 🔍 How to Scan & Test

1. Launch the app and grant Camera permissions.
2. Point your camera at the target photo (either printed in a frame or opened full-screen on another phone/laptop monitor).
3. Align the photo inside the **cyan targeting reticle box** on your screen.
4. Once detected:
   - Status badge turns green: `🟢 VIDEO ATTACHED & PLAYING`
   - Video overlays directly on top of the photo.
   - Tap **"🔄 Scan Again"** at the bottom anytime to reset the AR scene.

---

## 🧪 Code Verification

```bash
# Type check TypeScript code
bunx tsc --noEmit

# Run Expo project health diagnostics
bunx expo-doctor
```

---

## 📄 License
MIT License.
