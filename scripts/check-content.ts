/* Validates the question bank. Run: npm run check:content */
import { DIAGRAM_IDS } from '../src/content/diagrams/catalog'
import { ALL_QUESTIONS, QUESTION_BANK } from '../src/content/questions'
import { SIGN_IDS } from '../src/content/signs/catalog'
import { TOPICS } from '../src/content/topics'
import { validateQuestions } from '../src/content/validate'

const errors = validateQuestions(ALL_QUESTIONS, {
  topicIds: new Set(TOPICS.map((t) => t.id)),
  signIds: SIGN_IDS,
  diagramIds: DIAGRAM_IDS,
})

for (const topic of TOPICS) {
  const n = QUESTION_BANK.filter((q) => q.topic === topic.id).length
  console.log(`${topic.title.padEnd(26)} ${String(n).padStart(3)}`)
}
const hidden = ALL_QUESTIONS.length - QUESTION_BANK.length
console.log(`\n${QUESTION_BANK.length} verified questions (${hidden} hidden, unverified)`)

if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n${errors.join('\n')}`)
  process.exit(1)
}
console.log('Content OK')
