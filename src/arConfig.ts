/**
 * ====================================================================
 * AR ASSETS CONFIGURATION
 * ====================================================================
 * Photo and Video both unified to 9:16 / 16:9 Cinema Aspect Ratio!
 */

// 1. Target Image (Photo in frame)
export const TARGET_IMAGE_ASSET = require('../assets/target-image.png');

// 2. AR Video (Overlay video)
export const FRAME_VIDEO_ASSET = require('../assets/frame-video.mp4');

// 3. Physical Measurements & Calibration (in meters)
// Frame width in meters (e.g., 0.14 = 14 cm)
export const TARGET_PHYSICAL_WIDTH = 0.14;

// 16:9 Portrait Aspect Ratio (Height / Width = 16 / 9 = 1.777)
// Ab photo tracking plane aur video dono EXACT 9:16 ratio par hain!
export const RATIO_9_16 = 16 / 9;

// Width & Height match 1:1 on 9:16
export const VIDEO_WIDTH = TARGET_PHYSICAL_WIDTH;
export const VIDEO_HEIGHT = TARGET_PHYSICAL_WIDTH * RATIO_9_16; // 0.248m
