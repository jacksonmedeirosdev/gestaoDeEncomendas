interface EmptyStateProps {
  title: string
  description: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <section className="rounded-xl border border-dashed border-spidey-mist bg-surface px-6 py-10 text-center">
      <p className="text-3xl" aria-hidden="true">
        ◫
      </p>
      <h2 className="mt-2 text-lg font-bold text-secondary">{title}</h2>
      <p className="mt-1 text-sm text-text">{description}</p>
    </section>
  )
}
