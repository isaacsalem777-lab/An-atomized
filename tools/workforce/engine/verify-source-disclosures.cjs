const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');

const workspace = process.cwd();
const localRequire = createRequire(path.join(workspace, 'package.json'));
const ts = localRequire('typescript');
const React = localRequire('react');
const { renderToStaticMarkup } = localRequire('react-dom/server');

const source = readFileSync(path.join(workspace, 'src/components/MuscularFactPanel.tsx'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS,
} }).outputText;

function render(fieldList) {
  const moduleRecord = { exports: {} };
  const requireComponent = request => {
    if (request === '../data/muscularFacts') return {
      muscleFactFields: ['Location', 'Origin', 'Insertion', 'Action'],
      getMuscleFact: (_structure, field) => fieldList.includes(field) ? {
        field, values: [field], references: [{ id: field, url: 'https://example.invalid/anatomy', title: field }],
      } : null,
    };
    assert.equal(request, 'react/jsx-runtime');
    return localRequire(request);
  };
  // The exact-replacement guard runs before this verifier and permits only the reviewed JSX edit.
  new Function('require','module','exports',compiled)(requireComponent,moduleRecord,moduleRecord.exports);
  return renderToStaticMarkup(React.createElement(moduleRecord.exports.default, { structure: { name: 'Test muscle' } }));
}
const labels = markup => [...markup.matchAll(/<summary aria-label="([^"]+)">Sources<\/summary>/g)].map(match => match[1]);
const full = render(['Location', 'Origin', 'Insertion', 'Action']);
assert.deepEqual(labels(full), ['Sources for Location, Origin', 'Sources for Insertion, Action']);
assert.equal((full.match(/<a href=/g)||[]).length,4);
const sparse = render(['Location']);
assert.deepEqual(labels(sparse), ['Sources for Location']);
assert.equal((sparse.match(/<details>/g)||[]).length,1);
assert.equal((render([]).match(/<details>/g)||[]).length,0);
console.log('Source disclosures have distinct names and omit empty groups. Existing source links are retained.');
