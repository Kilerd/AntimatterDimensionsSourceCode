/**
 * Shared logic for the build-time translation pass.
 *
 * Source files keep their original English text. While bundling, every string that has an entry in a catalog under
 * src/i18n/<locale>/ is rewritten to `window.__ZH__ ? <translated> : <original>`, so there is no lookup cost at runtime.
 * Interpolations and concatenations become numbered placeholders: `Buy ${x} Dimension` has the key "Buy {0} Dimension".
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../..");
const CATALOG_DIR = path.join(ROOT, "src/i18n/zh-CN");
const FLAG = "__ZH__";

const COMPARISONS = new Set(["===", "!==", "==", "!=", "in", "instanceof", "<", ">", "<=", ">="]);
// Object properties (including compiled template data) which never hold visible text
const TECHNICAL_KEYS = new Set(["staticClass", "class", "style", "staticStyle", "ref", "slot", "key", "href", "src",
  "is", "type", "rawName", "expression", "directives", "UIClass", "component", "tab", "id", "theme", "rel", "for"]);
const TECHNICAL_CALLS = new Set(["_c", "require", "$emit", "_k", "querySelector", "getElementById", "addEventListener",
  "removeEventListener", "getItem", "setItem", "removeItem", "createElement", "$on", "on$", "includes", "startsWith",
  "endsWith", "indexOf", "split", "has", "bind", "bindRepeatable", "RegExp"]);

function normalize(text) {
  return text.trim().replace(/[ \t]*\r?\n[ \t]*/gu, "\n").replace(/[ \t]+/gu, " ");
}

function listCatalogs() {
  return fs.existsSync(CATALOG_DIR)
    ? fs.readdirSync(CATALOG_DIR).filter(f => f.endsWith(".json")).sort().map(f => path.join(CATALOG_DIR, f))
    : [];
}

let cached;
function loadCatalogs() {
  const files = listCatalogs();
  const stamp = files.map(f => `${f}:${fs.statSync(f).mtimeMs}`).join("|");
  if (cached && cached.stamp === stamp) return cached.data;
  const data = {};
  for (const file of files) {
    const content = JSON.parse(fs.readFileSync(file, "utf-8"));
    for (const [source, entries] of Object.entries(content)) {
      data[source] = Object.assign(data[source] || {}, entries);
    }
  }
  cached = { stamp, data };
  return data;
}

const isConcat = node => node.type === "BinaryExpression" && node.operator === "+";
const isText = node => node.type === "StringLiteral" || node.type === "TemplateLiteral";

function flatten(node, out = []) {
  if (isConcat(node)) {
    flatten(node.left, out);
    // The right side is only text concatenation if it contains text itself; otherwise it may be a numeric sum
    if (isConcat(node.right) && !containsText(node.right)) out.push(node.right);
    else flatten(node.right, out);
  } else {
    out.push(node);
  }
  return out;
}

function containsText(node) {
  return isConcat(node) ? containsText(node.left) || containsText(node.right) : isText(node);
}

/** Splits a text-like node into { key, args, lead, trail }, or returns undefined when it is not text */
function parseText(node, t) {
  let parts;
  if (isConcat(node)) {
    if (!containsText(node)) return undefined;
    parts = flatten(node);
    // Anything in front of the first text operand is evaluated on its own, as `a + b + " text"` may be a sum
    const first = parts.findIndex(isText);
    if (first > 1) {
      const lead = parts.slice(0, first).reduce((a, b) => t.binaryExpression("+", a, b));
      parts = [lead, ...parts.slice(first)];
    }
  } else if (isText(node)) {
    parts = [node];
  } else {
    return undefined;
  }

  let raw = "";
  const args = [];
  const add = arg => {
    raw += `{${args.length}}`;
    args.push(arg);
  };
  for (const part of parts) {
    if (part.type === "StringLiteral") {
      raw += part.value;
    } else if (part.type === "TemplateLiteral") {
      part.quasis.forEach((q, i) => {
        raw += q.value.cooked;
        if (i < part.expressions.length) add(part.expressions[i]);
      });
    } else {
      add(part);
    }
  }
  if (!/[A-Za-z]/u.test(raw.replace(/\{\d+\}/gu, ""))) return undefined;
  return { key: normalize(raw), args, lead: /^\s*/u.exec(raw)[0], trail: /\s*$/u.exec(raw)[0] };
}

function calleeName(node) {
  const callee = node.callee;
  if (callee.type === "Identifier") return callee.name;
  if (callee.type === "MemberExpression" && !callee.computed) return callee.property.name;
  return undefined;
}

function isTechnical(path) {
  const { parent, node, parentPath } = path;
  switch (parent.type) {
    case "BinaryExpression": return COMPARISONS.has(parent.operator);
    case "SwitchCase": return parent.test === node;
    case "ImportDeclaration": case "ExportNamedDeclaration": case "ExportAllDeclaration": case "Directive": return true;
    case "TaggedTemplateExpression": return true;
    case "MemberExpression": case "OptionalMemberExpression": return parent.property === node;
    case "AssignmentPattern": return false;
    case "ObjectMethod": case "ClassMethod": case "ClassProperty": return parent.key === node;
    case "ObjectProperty": {
      if (parent.key === node) return true;
      const key = parent.key.name || parent.key.value;
      if (TECHNICAL_KEYS.has(key)) return true;
      // Component names
      return key === "name" && parentPath.parentPath.parent.type === "ExportDefaultDeclaration";
    }
    case "NewExpression": case "CallExpression": {
      const name = calleeName(parent);
      if (name === "_c") return parent.arguments[0] === node;
      return TECHNICAL_CALLS.has(name);
    }
    default: return false;
  }
}

/** Calls visit(path, parsed) for each outermost text node which may be shown to the player */
function visitTexts(programPath, t, visit) {
  const handler = {
    enter(path) {
      if (path.node.__i18n) {
        // Already generated output; the nested expressions still have to be visited
        return;
      }
      const inTechnicalKey = path.isObjectProperty() && !path.node.computed &&
        ["staticClass", "class", "style", "staticStyle", "directives"].includes(path.node.key.name || path.node.key.value);
      if (inTechnicalKey) {
        path.skip();
        return;
      }
      if (!isText(path.node) && !isConcat(path.node)) return;
      // Only consider whole concatenations
      if (isConcat(path.parent) && path.node.type !== "TemplateLiteral" && containsText(path.parent)) return;
      if (isConcat(path.parent) && path.node.type === "TemplateLiteral") return;
      if (isTechnical(path)) return;
      const parsed = parseText(path.node, t);
      if (parsed) visit(path, parsed);
    }
  };
  programPath.traverse(handler);
}

function relativeSource(filename) {
  return path.relative(ROOT, filename.split("?")[0]).split(path.sep).join("/");
}

function buildTranslated(translation, parsed, t) {
  const pieces = `${parsed.lead}${translation}${parsed.trail}`.split(/\{(\d+)\}/u);
  const quasis = [];
  const expressions = [];
  const escape = s => s.replace(/\\/gu, "\\\\").replace(/`/gu, "\\`").replace(/\$\{/gu, "\\${");
  pieces.forEach((piece, i) => {
    if (i % 2 === 0) quasis.push(t.templateElement({ raw: escape(piece), cooked: piece }, i === pieces.length - 1));
    else expressions.push(t.cloneNode(parsed.args[Number(piece)], true));
  });
  const node = expressions.length === 0 ? t.stringLiteral(quasis[0].value.cooked) : t.templateLiteral(quasis, expressions);
  node.__i18n = true;
  return node;
}

module.exports = { ROOT, CATALOG_DIR, FLAG, normalize, listCatalogs, loadCatalogs, visitTexts, relativeSource,
  buildTranslated };
