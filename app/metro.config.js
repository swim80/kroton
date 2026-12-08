// Lets the app import brand/tokens.json from the monorepo root (the single source of design tokens).
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, '../brand')];

module.exports = config;
