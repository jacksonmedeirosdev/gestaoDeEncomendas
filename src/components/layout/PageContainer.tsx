import type { ReactNode } from 'react'

interface PageContainerProps {
  title: string
  description?: string
  children: ReactNode
}

export function PageContainer({ title, description, children }: PageContainerProps) {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 outline-none">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-secondary sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 text-text">{description}</p>}
        </header>
        {children}
      </div>
    </main>
  )
}
