interface ComingSoonProps {
  title: string
  description: string
}

/** Placeholder for feature pages that are planned but not built yet. */
export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title">{title}</h1>
      <p>{description}</p>
      <p role="status">
        <strong>Coming soon.</strong>
      </p>
    </section>
  )
}
