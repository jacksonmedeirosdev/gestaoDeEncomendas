import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AppError } from '../../errors/AppError'
import { logger } from '../../errors/logger'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message =
      error instanceof AppError
        ? error.userMessage
        : 'Ocorreu um erro inesperado. Tente novamente.'

    return { hasError: true, message }
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo): void {
    logger.error(error)
    logger.error(
      new AppError('UNKNOWN_ERROR', errorInfo.componentStack ?? 'Sem stack disponível', {
        operacao: 'renderização',
      }),
    )
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-background p-6 text-text">
          <div className="max-w-md rounded-xl bg-surface p-8 text-center shadow-lg">
            <h1 className="text-2xl font-bold text-secondary">
              Não foi possível abrir esta tela
            </h1>
            <p className="mt-3">{this.state.message}</p>
            <button
              type="button"
              className="mt-6 rounded-lg bg-primary px-5 py-3 font-semibold text-spidey-white"
              onClick={() => window.location.assign('/')}
            >
              Voltar ao início
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
