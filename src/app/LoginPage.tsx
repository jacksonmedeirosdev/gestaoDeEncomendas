import { LoginForm } from '../features/auth/components/LoginForm'

export function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary p-4 sm:p-6">
      <section className="w-full max-w-md rounded-xl bg-surface p-5 shadow-xl sm:p-8">
        <header className="mb-6 text-center">
          <p className="text-sm font-semibold text-accent">Acesso ao sistema</p>
          <h1 className="mt-1 text-2xl font-bold text-secondary">Encomendas na Portaria</h1>
        </header>
        <LoginForm />
      </section>
    </main>
  )
}
