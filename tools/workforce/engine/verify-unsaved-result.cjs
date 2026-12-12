const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const workspace = process.cwd();
const source = readFileSync(path.join(workspace, 'src/components/MuscularLessonView.tsx'), 'utf8');

assert.match(source, /const\s*\[unsavedIdentification,\s*setUnsavedIdentification\]\s*=\s*useState<StageResult>\(\)/);
assert.match(source, /catch\s*\{[\s\S]*?setUnsavedIdentification\(result\)[\s\S]*?setShowResult\(true\)/);
assert.match(source, /setUnsavedIdentification\(undefined\)/);
assert.match(source, /const\s+displayedResult\s*=\s*unsavedIdentification\s*\?\?\s*progress\.identification/);
assert.match(source, /Identification\s*\{displayedResult\s*\?\s*displayedResult\.correct\s*\+\s*' \/ '\s*\+\s*displayedResult\.total\s*:\s*'incomplete'\}/);
assert.match(source, /const\s+mastery\s*=\s*isMuscularLessonMastered\(progress\)/);

console.log('Unsaved muscular identification is retained for the current result view; persisted progress alone controls mastery.');
