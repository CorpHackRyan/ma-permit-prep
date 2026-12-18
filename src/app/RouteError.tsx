import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { Mascot } from '../components/Mascot'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main style={{ padding: 'var(--space-6) var(--space-5)', display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 'var(--space-2)' }}>
      <Mascot mood={notFound ? 'think' : 'oops'} size={160} />
      <h1>{notFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p>{notFound ? 'Looks like a wrong turn. Let’s get you back on the road.' : 'Try reloading the page. Your progress is saved.'}</p>
      <Link to="/">Back to home</Link>
    </main>
  )
}
