import type { User } from '../../types'

interface HeaderProps {
  user: User
  onLogout: () => void
}

export function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-spidey-mist bg-surface px-4 py-3 sm:px-6">
      <div>
        <p className="font-bold text-secondary">Encomendas na Portaria</p>
        <p className="text-sm text-text">{user.nome}</p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="min-h-11 rounded-lg border border-secondary px-4 py-2 font-semibold text-secondary outline-none transition hover:bg-background focus-visible:ring-4 focus-visible:ring-accent/40"
      >
        Sair
      </button>
    </header>
  )
}
