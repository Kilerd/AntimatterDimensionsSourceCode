/**
 * @type {import('@vue/cli-service').ProjectOptions}
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const { listCatalogs } = require("./build/i18n/core");

const DEV = process.env.VUE_APP_DEV === "true";
const STEAM = process.env.VUE_APP_STEAM === "true";

// Translations are compiled into the bundle, so cached loader results have to depend on them
function translationHash() {
  const hash = crypto.createHash("md5");
  const tools = ["core.js", "babel-plugin.js", "template-loader.js"].map(f => path.join(__dirname, "build/i18n", f));
  for (const file of [...listCatalogs(), ...tools]) hash.update(fs.readFileSync(file));
  return hash.digest("hex");
}

module.exports = {
  publicPath: "./",
  lintOnSave: false,
  outputDir: STEAM ? "../AppFiles" : "dist",
  configureWebpack: {
    devtool: DEV ? "eval-source-map" : "source-map",
  },
  chainWebpack: config => {
    const hash = translationHash();
    config.module.rule("js").use("babel-loader").tap(options => ({ ...options, cacheIdentifier: hash }));
    config.module.rule("vue").use("vue-loader").tap(options => ({
      ...options,
      cacheIdentifier: `${options.cacheIdentifier}-${hash}`
    }));
    config.module.rule("translate-templates")
      .post()
      .test(/\.vue$/u)
      .resourceQuery(/type=template/u)
      .use("translate-templates")
      .loader(path.join(__dirname, "build/i18n/template-loader.js"));
  }
};
