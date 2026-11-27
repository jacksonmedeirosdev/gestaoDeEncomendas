interface BatchSummaryProps {
  total: number
  pendingProblems: number
}

export function BatchSummary({
  total,
  pendingProblems,
}: BatchSummaryProps) {
  return (
    <section className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-spidey-mist bg-surface p-4">
        <p className="text-sm text-text-muted">Pacotes no lote</p>
        <p className="text-3xl font-bold text-primary">{total}</p>
      </div>
      <div
        className={`rounded-xl border p-4 ${
          pendingProblems > 0
            ? 'border-status-error bg-status-error/10'
            : 'border-status-delivered bg-status-delivered/10'
        }`}
      >
        <p className="text-sm text-text-muted">Itens problemáticos</p>
        <p className="text-3xl font-bold text-text">{pendingProblems}</p>
      </div>
    </section>
  )
}
