const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Support 3D, image, and video assets for ViroReact
config.resolver.assetExts.push(
  'obj', 'mtl', 'JPG', 'jpg', 'png', 'PNG',
  'mp4', 'MP4', 'gltf', 'glb', 'vrx', 'hdr'
);

module.exports = config;
