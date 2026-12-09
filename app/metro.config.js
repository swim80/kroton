// Lets the app import brand/tokens.json from the monorepo root (the single source of design tokens).
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, '../brand')];
// Files under ../brand (e.g. logo PNGs) must resolve react-native from the app's node_modules.
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];

module.exports = config;
