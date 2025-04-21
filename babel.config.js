module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Optional: add plugins here if needed
    plugins: [],
  };
};
