import { readFileSync } from 'node:fs'

const [task] = process.argv.slice(2)
const read = file => readFileSync(file, 'utf8')
let passed
if (task === 'mobile-input') {
  const answer = read('src/components/LessonView.tsx').match(/<input\b[^]*?id="challenge-answer"[^]*?\/>/)?.[0] ?? ''
  passed = /autoCorrect="off"/.test(answer) && /inputMode="text"/.test(answer) &&
    /autoCapitalize="none"/.test(answer) && /spellCheck=\{false\}/.test(answer)
} else if (task === 'invalid-answer-state' || task === 'submit-key-hint') {
  const answer = read('src/components/LessonView.tsx').match(/<input\b[^]*?id="challenge-answer"[^]*?\/>/)?.[0] ?? ''
  passed = task === 'invalid-answer-state'
    ? /aria-invalid=\{feedback === 'incorrect'\}/.test(answer) && /aria-describedby="challenge-feedback"/.test(answer)
    : /enterKeyHint="done"/.test(answer) && /autoCorrect="off"/.test(answer)
} else if (task === 'mastered-label') {
  const list = read('src/components/MuscularLessonList.tsx')
  const label = list.match(/aria-label=\{available[^\n]+/)?.[0] ?? ''
  passed = /status === 'mastered'/.test(label) && /Mastered|mastered/.test(label.replace(/status === 'mastered'/, '')) &&
    /'locked'/.test(label) && /coming soon/.test(label) && /Open \$\{title\} lesson/.test(label)
} else if (task === 'reduced-motion-entry') {
  const css = read('src/components/MuscularLesson.css')
  passed = /@keyframes muscular-enter\s*\{\s*from\s*\{\s*opacity:\s*0\s*;?\s*\}\s*to\s*\{\s*opacity:\s*1\s*;?\s*\}/.test(css) &&
    /\.muscular-identification\s*\{\s*animation:\s*muscular-enter/.test(css) &&
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*(?:[^{}]*\{[^{}]*\}\s*)*\.muscular-identification\s*\{\s*animation:\s*none/.test(css)
} else {
  throw new Error('Unknown protected gameplay check')
}
if (!passed) {
  console.error(`Missing gameplay behavior: ${task}`)
  process.exitCode = 1
} else {
  console.log(`PASS gameplay behavior: ${task}`)
}
