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

// Stylesheets are copied without a hash in their name. A CDN or browser may cache them for hours, so their links contain
// a version which changes together with their content
function stylesVersion() {
  const hash = crypto.createHash("md5");
  const directory = path.join(__dirname, "public/stylesheets");
  for (const file of fs.readdirSync(directory, { recursive: true }).filter(f => f.endsWith(".css")).sort()) {
    hash.update(fs.readFileSync(path.join(directory, file)));
  }
  return hash.digest("hex").slice(0, 8);
}

process.env.VUE_APP_STYLES_VERSION = stylesVersion();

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
