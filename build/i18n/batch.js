/* eslint-disable no-console */
/**
 * Splits untranslated text into numbered batches and merges finished ones back into the catalogs.
 *   node build/i18n/batch.js split <missing.json> <out.json> <path prefix ...>
 *   node build/i18n/batch.js merge <catalog name> <batch.json> <answers.json ...>
 * Answers map batch ids to translations: { "12": "译文", "13": null }
 */
const fs = require("fs");
const path = require("path");

const { CATALOG_DIR } = require("./core");

const read = file => JSON.parse(fs.readFileSync(file, "utf-8"));
const [, , mode, ...args] = process.argv;

if (mode === "split") {
  const [input, output, ...prefixes] = args;
  const entries = [];
  const byKey = new Map();
  for (const [file, texts] of Object.entries(read(input))) {
    if (!prefixes.some(p => file.startsWith(p))) continue;
    for (const [en, sources] of Object.entries(texts)) {
      // Sentences are safe to share between files, while single words may be identifiers in some of them
      const known = en.includes(" ") && byKey.get(en);
      if (known) {
        known.files.push(file);
        continue;
      }
      const entry = { id: entries.length, files: [file], en };
      if (sources) entry.args = sources;
      entries.push(entry);
      byKey.set(en, entry);
    }
  }
  fs.writeFileSync(output, `[\n${entries.map(e => JSON.stringify(e)).join(",\n")}\n]\n`);
  console.log(output, entries.length, fs.statSync(output).size);
} else {
  const [name, batch, ...answers] = args;
  const target = path.join(CATALOG_DIR, `${name}.json`);
  const catalog = fs.existsSync(target) ? read(target) : {};
  const translated = Object.assign({}, ...answers.map(read));
  let missing = 0;
  for (const { id, files, en } of read(batch)) {
    if (!(id in translated)) {
      missing++;
      continue;
    }
    for (const file of files) (catalog[file] = catalog[file] || {})[en] = translated[id];
  }
  fs.mkdirSync(CATALOG_DIR, { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`${target}: ${missing} ids without an answer`);
}
