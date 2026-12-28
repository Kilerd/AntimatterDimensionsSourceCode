const { FLAG, loadCatalogs, visitTexts, relativeSource, buildTranslated } = require("./core");

module.exports = function translatePlugin({ types: t }) {
  return {
    name: "translate-source-text",
    visitor: {
      // Everything happens on entry, before any preset can compile template literals away
      Program(program, state) {
        const filename = state.opts.filename || state.filename;
        if (!filename || filename.includes("node_modules")) return;
        const source = relativeSource(filename);
        const catalogs = loadCatalogs();
        const own = catalogs[source] || {};
        // Shared entries only apply to templates, since text in scripts might be used as an identifier
        const shared = state.opts.isTemplate ? catalogs["*"] || {} : {};
        if (Object.keys(own).length === 0 && Object.keys(shared).length === 0) return;
        visitTexts(program, t, (path, parsed) => {
          const translation = Object.prototype.hasOwnProperty.call(own, parsed.key)
            ? own[parsed.key]
            : shared[parsed.key];
          if (typeof translation !== "string") return;
          const original = path.node;
          original.__i18n = true;
          path.replaceWith(t.conditionalExpression(
            t.memberExpression(t.identifier("window"), t.identifier(FLAG)),
            buildTranslated(translation, parsed, t),
            original
          ));
        });
      }
    }
  };
};
