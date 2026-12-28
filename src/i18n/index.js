/**
 * Interface language. Kept in its own localStorage entry so that it never becomes part of a save file.
 *
 * Text is translated while bundling (see build/i18n), and the generated code picks a language through window.__ZH__.
 * Much of the game's text is evaluated once on startup, so switching languages reloads the page.
 */
const STORAGE_KEY = "AD_interfaceLanguage";

export const LANGUAGES = [
  { code: "zh-CN", name: "简体中文" },
  { code: "en", name: "English" },
];

function readLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (LANGUAGES.some(l => l.code === stored)) return stored;
  } catch (e) {
    // Storage can be unavailable in private windows
  }
  return "zh-CN";
}

export const currentLanguage = readLanguage();
export const isChinese = currentLanguage === "zh-CN";

window.__ZH__ = isChinese;
document.documentElement.lang = currentLanguage;
if (isChinese) document.title = "反物质维度";

export function setLanguage(code) {
  if (code === currentLanguage || !LANGUAGES.some(l => l.code === code)) return;
  localStorage.setItem(STORAGE_KEY, code);
  window.location.reload();
}
