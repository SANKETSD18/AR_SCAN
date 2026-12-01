// Replace these two local files with the final image and portrait video.
export const TARGET_IMAGE_ASSET = require('../assets/target-image.png');
export const FRAME_VIDEO_ASSET = require('../assets/frame-video.mp4');

// Width of the printed target in meters: 0.14 = 14 cm.
// AR uses this for detection only; fullscreen playback does not depend on its size.
export const TARGET_PHYSICAL_WIDTH = 0.14;
