import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import { getQuestion } from '../content/questions'
import { loadState } from '../lib/storage'
import { routes } from './routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

/** The question on screen, looked up by its prompt. */
function currentQuestion() {
  const heading = screen.getAllByRole('heading', { level: 2 }).find((h) => h.id.startsWith('q-'))!
  return getQuestion(heading.id.slice(2))!
}

describe('app shell', () => {
  it('renders home with the real exam format and a first step', async () => {
    renderAt('/')
    expect(await screen.findByText(/25 questions, 18 correct to pass, 25 minutes/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /start with permits & jol/i })).toBeInTheDocument()
  })

  it('navigates with the tab bar and marks the current tab', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await screen.findByRole('heading', { level: 1 })
    const nav = screen.getByRole('navigation', { name: 'Main' })
    await user.click(within(nav).getByRole('link', { name: 'Exam' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Mock exam' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Exam' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows a not-found page for unknown routes', async () => {
    renderAt('/nope')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('toggles sound and remembers it', async () => {
    const user = userEvent.setup()
    renderAt('/')
    const button = await screen.findByRole('button', { name: 'Sound effects' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(loadState().settings.soundOn).toBe(false)
  })
})

describe('practice', () => {
  it('answers a question, shows the explanation and source, and saves the answer', async () => {
    const user = userEvent.setup()
    renderAt('/practice/alcohol')
    await screen.findByText('Question 1 of 10')
    const q = currentQuestion()
    expect(q.topic).toBe('alcohol')

    await user.click(screen.getByRole('button', { name: new RegExp(escape(q.correct)) }))

    expect(await screen.findByText(q.explanation)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(`p\\. ${q.source.page}`))).toBeInTheDocument()
    expect(loadState().answers).toMatchObject([{ qid: q.id, correct: true, mode: 'practice' }])
    expect(screen.getByRole('button', { name: /next/i })).toHaveFocus()
  })

  it('shows the right answer after a wrong pick and adds it to Review', async () => {
    const user = userEvent.setup()
    renderAt('/practice/signs')
    await screen.findByText('Question 1 of 10')
    const q = currentQuestion()
    await user.click(screen.getByRole('button', { name: new RegExp(escape(q.wrong[0])) }))
    expect(await screen.findByText('Not quite.')).toBeInTheDocument()
    expect(screen.getByText(q.correct, { selector: 'strong' })).toBeInTheDocument()
    expect(loadState().answers[0]).toMatchObject({ qid: q.id, correct: false })
  })

  it('finishes a session of 10 with a summary', async () => {
    const user = userEvent.setup()
    renderAt('/practice/parking')
    for (let i = 1; i <= 10; i++) {
      await screen.findByText(`Question ${i} of 10`)
      await user.keyboard('1')
      await user.click(await screen.findByRole('button', { name: i === 10 ? /see results/i : /next/i }))
    }
    expect(await screen.findByText(/of 10 correct/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Another 10' })).toBeInTheDocument()
  })

  it('review is empty until something is missed', async () => {
    renderAt('/review')
    expect(await screen.findByRole('heading', { name: 'Nothing to review' })).toBeInTheDocument()
  })
})

describe('mock exam', () => {
  it('runs 25 questions with a timer and grades on finish', async () => {
    const user = userEvent.setup()
    renderAt('/exam')
    await user.click(await screen.findByRole('button', { name: 'Start exam' }))
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
    expect(screen.getByText('Question 1 of 25')).toBeInTheDocument()

    // Answer the first question correctly, then finish early.
    const heading = screen.getByRole('heading', { level: 2, name: /.+/ })
    const q = getQuestionByPrompt(heading.textContent!)
    await user.click(screen.getByRole('radio', { name: new RegExp(escape(q.correct)) }))
    await user.click(screen.getByText('All questions'))
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    expect(screen.getByText(/24 questions are unanswered/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Finish anyway' }))

    expect(await screen.findByRole('heading', { level: 1, name: /not yet/i })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '1 of 25 correct' })).toBeInTheDocument()
    const saved = loadState()
    expect(saved.exams).toHaveLength(1)
    expect(saved.exams[0]).toMatchObject({ score: 1, total: 25, passed: false })
  })
})

describe('signs', () => {
  it('opens a sign’s meaning from the gallery', async () => {
    const user = userEvent.setup()
    renderAt('/signs')
    await user.click(await screen.findByRole('button', { name: /^Yield$/ }))
    expect(await screen.findByText(/Let vehicles, bicyclists, and pedestrians go first/)).toBeInTheDocument()
  })

  it('flips a flashcard', async () => {
    const user = userEvent.setup()
    renderAt('/signs?tab=flashcards')
    const card = await screen.findByRole('button', { name: /tap to reveal/i })
    await user.click(card)
    expect(card).toHaveAccessibleName(/tap to flip back/i)
  })
})

describe('get ready', () => {
  it('links the RMV checklist PDF and saves checked documents', async () => {
    const user = userEvent.setup()
    renderAt('/ready')
    expect(await screen.findByRole('link', { name: /official rmv documents checklist/i })).toHaveAttribute('href', '/docs/standard-dm-license-checklist.pdf')
    await user.click(screen.getByRole('checkbox', { name: /U\.S\. Passport/ }))
    expect(loadState().checklist['us-passport']).toBe(true)
    expect(screen.getByText(/proof of identity/i).textContent).toMatch(/covered/)
  })
})

describe('progress', () => {
  it('counts badges earned by restored progress (not only ones celebrated live)', async () => {
    localStorage.setItem(
      'ma-permit-prep:v1',
      JSON.stringify({ version: 1, answers: [{ qid: 'lic-001', correct: true, at: Date.now(), mode: 'practice' }], exams: [], settings: {}, checklist: {}, badges: {} }),
    )
    renderAt('/progress')
    const badge = (await screen.findByText('Keys in the Ignition')).closest('li')!
    expect(badge).toHaveTextContent('Earned')
  })
})

describe('learn', () => {
  it('shows cited study notes for a topic', async () => {
    renderAt('/learn/alcohol')
    expect(await screen.findByRole('heading', { level: 1, name: 'Alcohol & Drugs' })).toBeInTheDocument()
    expect(screen.getAllByText(/^p\. \d+/).length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: /quiz me/i })).toHaveAttribute('href', '/practice/alcohol')
  })
})

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function getQuestionByPrompt(prompt: string) {
  const saved = JSON.parse(localStorage.getItem('ma-permit-prep:exam-in-progress')!) as { qids: string[] }
  return saved.qids.map((id) => getQuestion(id)!).find((q) => q.prompt === prompt)!
}
