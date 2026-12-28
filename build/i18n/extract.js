/* eslint-disable no-console */
/**
 * Lists translatable text and reports coverage.
 *   node build/i18n/extract.js [path prefix ...]           coverage per file
 *   node build/i18n/extract.js --missing [path prefix ...] untranslated entries as JSON, with placeholder sources
 *   node build/i18n/extract.js --check                     validates catalogs (unknown keys, bad placeholders)
 * An entry set to null in a catalog is a string which intentionally stays as it is.
 */
const babel = require("@babel/core");
const compiler = require("vue-template-compiler");
const fs = require("fs");
const generate = require("@babel/generator").default;
const path = require("path");
const { compileTemplate, parse } = require("@vue/component-compiler-utils");

const { ROOT, loadCatalogs, relativeSource, visitTexts } = require("./core");

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(vue|js)$/u.test(entry.name)) out.push(full);
  }
  return out;
}

function collect(code, isTemplate, add) {
  babel.transformSync(code, {
    babelrc: false,
    configFile: false,
    code: false,
    plugins: [({ types: t }) => ({
      visitor: {
        Program(program) {
          visitTexts(program, t, (p, parsed) => add(parsed.key, parsed.args.map(
            a => generate(a, { compact: true }).code.replace(/_vm\./gu, "").slice(0, 90)
          ), isTemplate));
        }
      }
    })]
  });
}

function extractFile(file) {
  const entries = new Map();
  const add = (key, args, isTemplate) => {
    if (!entries.has(key)) entries.set(key, { args, isTemplate });
  };
  const source = fs.readFileSync(file, "utf-8");
  if (file.endsWith(".vue")) {
    const sfc = parse({ source, filename: file, compiler, needMap: false });
    if (sfc.script) collect(sfc.script.content, false, add);
    if (sfc.template) {
      const { code } = compileTemplate({ source: sfc.template.content, filename: file, compiler,
        compilerOptions: { whitespace: "condense" } });
      collect(code, true, add);
    }
  } else {
    collect(source, false, add);
  }
  return entries;
}

// Strings which are almost certainly identifiers are left out of the listings (but could still be translated)
const isIdentifier = key => /^[^\sA-Z{]*$/u.test(key) || /^[a-z]+[A-Z]\w*$/u.test(key) || /^[colts]-[a-z]/u.test(key) ||
  /^(var\(|#|fa[sr]? |https?:|\.\/)/u.test(key) || /^[A-Z_\d]+$/u.test(key) && key.includes("_");

const args = process.argv.slice(2);
const flags = args.filter(a => a.startsWith("--"));
const prefixes = args.filter(a => !a.startsWith("--"));
const catalogs = loadCatalogs();
const files = walk(path.join(ROOT, "src")).filter(f => {
  const rel = relativeSource(f);
  if (rel.startsWith("src/i18n") || rel.startsWith("src/steam/bindings")) return false;
  return prefixes.length === 0 || prefixes.some(p => rel.startsWith(p));
});

const missing = {};
const report = [];
let problems = 0;
const seen = new Set();
for (const file of files) {
  const rel = relativeSource(file);
  seen.add(rel);
  const entries = extractFile(file);
  const own = catalogs[rel] || {};
  const shared = catalogs["*"] || {};
  let total = 0;
  let done = 0;
  for (const [key, { args: sources, isTemplate }] of entries) {
    const has = key in own || (isTemplate && key in shared);
    if (!has && isIdentifier(key)) continue;
    total++;
    if (has) {
      done++;
      const value = key in own ? own[key] : shared[key];
      if (typeof value === "string") {
        for (const m of value.matchAll(/\{(\d+)\}/gu)) {
          if (Number(m[1]) >= sources.length) {
            problems++;
            console.error(`BAD PLACEHOLDER ${m[0]} in ${rel}: ${key.slice(0, 80)}`);
          }
        }
      }
    } else {
      (missing[rel] = missing[rel] || {})[key] = sources.length > 0 ? sources : "";
    }
  }
  if (flags.includes("--check")) {
    for (const key of Object.keys(own)) {
      if (!entries.has(key)) {
        problems++;
        console.error(`UNKNOWN KEY in ${rel}: ${JSON.stringify(key.slice(0, 100))}`);
      }
    }
  }
  if (total > 0) report.push([rel, done, total]);
}
if (flags.includes("--check")) {
  for (const rel of Object.keys(catalogs)) {
    if (rel !== "*" && prefixes.length === 0 && !seen.has(rel)) {
      problems++;
      console.error(`UNKNOWN FILE ${rel}`);
    }
  }
  console.log(problems === 0 ? "catalogs OK" : `${problems} problems`);
  process.exitCode = problems === 0 ? 0 : 1;
} else if (flags.includes("--missing")) {
  console.log(JSON.stringify(missing, null, 1));
} else {
  for (const [rel, done, total] of report) if (done < total) console.log(`${done}/${total}\t${rel}`);
  const sum = i => report.reduce((a, r) => a + r[i], 0);
  console.log(`TOTAL ${sum(1)}/${sum(2)} (${(100 * sum(1) / sum(2)).toFixed(1)}%)`);
}
