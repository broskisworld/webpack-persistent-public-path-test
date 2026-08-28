const path = require("path");

const output = {
  path: path.resolve(__dirname, "public/cdn"),
  filename: "[name].js",
  chunkFilename: "[name].[contenthash].chunk.js",
  clean: false,
};

module.exports = [
  {
    name: "fixed",
    mode: "production",
    devtool: false,
    entry: { "widget-fixed": "./src/index-fixed.js" },
    // IMPORTANT: publicPath must NOT be "auto" here. "auto" emits a runtime
    // detection module that runs before any entry code and throws when the
    // script src is missing — our runtime assignment would never execute.
    output: { ...output, publicPath: "" },
  },
  {
    name: "broken",
    mode: "production",
    devtool: false,
    entry: { "widget-broken": "./src/index-broken.js" },
    output: { ...output, publicPath: "auto" },
  },
];
