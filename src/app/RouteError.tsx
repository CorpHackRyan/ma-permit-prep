import { Link, isRouteErrorResponse, useRouteError } from 'react-router'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main style={{ padding: 'var(--space-5)' }}>
      <h1>{notFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p>{notFound ? "That page doesn't exist." : 'Try reloading the page. Your progress is saved.'}</p>
      <Link to="/">Back to home</Link>
    </main>
  )
}
