/**
 * ====================================================================
 * AR ASSETS CONFIGURATION
 * ====================================================================
 * Jab bhi kisi naye PC par build karein ya naye target image/video lagayein,
 * sirf is file mein path ya file ka naam update karein.
 * 
 * NOTE: Metro Bundler ke rule ke mutabik local assets require() se aate hain.
 */

// 1. Target Image (Jo photo frame mein scan karni hai)
export const TARGET_IMAGE_ASSET = require('../assets/target-image.png');

// 2. AR Video (Jo photo scan hone par play hogi)
export const FRAME_VIDEO_ASSET = require('../assets/frame-video.mp4');

// 3. Physical Measurements & Calibration (in meters)
// Frame ki real-world width (left to right in meters, e.g. 0.14 = 14 cm)
export const TARGET_PHYSICAL_WIDTH = 0.14;

// Target image actual aspect ratio (Height / Width = 1448 / 1086 = 1.3333 ~ 4:3)
export const TARGET_ASPECT_RATIO = 1448 / 1086;

// Video scale dimensions in meters (matches photo 1:1)
export const VIDEO_WIDTH = TARGET_PHYSICAL_WIDTH;
export const VIDEO_HEIGHT = TARGET_PHYSICAL_WIDTH * TARGET_ASPECT_RATIO;
