import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider } from 'react-router/dom'
import { createMemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from './routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('app shell', () => {
  it('renders the home page with the real exam format', async () => {
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: /learner's permit/i })).toBeInTheDocument()
    expect(screen.getByText('18 correct')).toBeInTheDocument()
    expect(screen.getByText('25 min')).toBeInTheDocument()
  })

  it('navigates between sections with the main nav', async () => {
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
})
