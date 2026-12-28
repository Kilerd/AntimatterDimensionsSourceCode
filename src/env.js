export const DEV = process.env.VUE_APP_DEV === "true";
export const STEAM = process.env.VUE_APP_STEAM === "true";
export const MAC = window.navigator.platform === "MacIntel";

// The version makes sure that caches never serve an outdated stylesheet (see vue.config.js)
export const stylesheetUrl = name => `stylesheets/${name}.css?${process.env.VUE_APP_STYLES_VERSION}`;
