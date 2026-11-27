import { useState } from 'react'
import {
  Button,
  EmptyState,
  Input,
  Modal,
  Spinner,
  StatusBadge,
  Toast,
} from '../components/ui'

const palette = [
  { name: 'spidey-red', className: 'bg-spidey-red', hex: '#DF1F2D' },
  { name: 'spidey-red-vivid', className: 'bg-spidey-red-vivid', hex: '#DE0606' },
  { name: 'spidey-red-dark', className: 'bg-spidey-red-dark', hex: '#B11313' },
  { name: 'spidey-red-deep', className: 'bg-spidey-red-deep', hex: '#AC0202' },
  { name: 'spidey-blue', className: 'bg-spidey-blue', hex: '#2B3784' },
  { name: 'spidey-blue-bright', className: 'bg-spidey-blue-bright', hex: '#007FD7' },
  { name: 'spidey-blue-light', className: 'bg-spidey-blue-light', hex: '#447BBE' },
  { name: 'spidey-ink', className: 'bg-spidey-ink', hex: '#3F3F3F' },
  { name: 'spidey-black', className: 'bg-spidey-black', hex: '#000000' },
  { name: 'spidey-white', className: 'bg-spidey-white', hex: '#FFFFFF' },
  { name: 'spidey-mist', className: 'bg-spidey-mist', hex: '#E2E2E2' },
]

const statuses = [
  { name: 'Pendente', icon: '◷', className: 'bg-status-pending text-spidey-white' },
  { name: 'Entregue', icon: '✓', className: 'bg-status-delivered text-spidey-white' },
  { name: 'Na fila', icon: '⋯', className: 'bg-status-queued text-text' },
  { name: 'Lendo', icon: '◉', className: 'bg-status-reading text-spidey-white' },
  { name: 'Revisão', icon: '!', className: 'border-2 border-status-review bg-surface text-text' },
  { name: 'Erro', icon: '×', className: 'bg-status-error text-spidey-white' },
]

export function StyleguidePage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <main className="min-h-screen bg-background p-6 text-text">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <p className="text-sm font-semibold text-accent">T03 · Identidade visual</p>
          <h1 className="mt-1 text-3xl font-bold text-secondary">Styleguide</h1>
        </header>

        <section className="rounded-xl bg-surface p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-bold text-secondary">Paleta</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {palette.map((color) => (
              <div key={color.name} className="overflow-hidden rounded-lg border border-spidey-mist">
                <div className={`h-24 ${color.className}`} />
                <div className="p-3">
                  <p className="font-semibold">{color.name}</p>
                  <p className="text-sm">{color.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-surface p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-bold text-secondary">Tokens semânticos</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-primary p-4 text-spidey-white">Primary</div>
            <div className="rounded-lg bg-primary-hover p-4 text-spidey-white">Primary hover</div>
            <div className="rounded-lg bg-secondary p-4 text-spidey-white">Secondary</div>
            <div className="rounded-lg bg-accent p-4 text-spidey-white">Accent</div>
            <div className="rounded-lg border border-spidey-mist bg-surface p-4 text-text">Surface</div>
            <div className="rounded-lg bg-background p-4 text-text">Background</div>
          </div>
        </section>

        <section className="rounded-xl bg-surface p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-bold text-secondary">Status</h2>
          <div className="flex flex-wrap gap-3">
            {statuses.map((status) => (
              <span
                key={status.name}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold ${status.className}`}
              >
                <span aria-hidden="true">{status.icon}</span>
                {status.name}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-surface p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-bold text-secondary">Componentes de UI</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="font-semibold">Button</h3>
              <div className="flex flex-wrap gap-3">
                <Button>Normal</Button>
                <Button variant="secondary">Secundário</Button>
                <Button loading>Carregando</Button>
                <Button disabled>Desabilitado</Button>
                <Button variant="danger" error>Erro</Button>
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold">Input</h3>
              <Input label="Campo normal" placeholder="Digite aqui" />
              <Input label="Campo com erro" defaultValue="valor inválido" error="Informe um valor válido." />
              <Input label="Campo desabilitado" disabled value="Desabilitado" readOnly />
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold">StatusBadge</h3>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status="pendente" />
                <StatusBadge status="entregue" />
                <StatusBadge status="na_fila" />
                <StatusBadge status="lendo" />
                <StatusBadge status="lido" />
                <StatusBadge status="revisao" />
                <StatusBadge status="erro" />
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold">Spinner</h3>
              <Spinner />
            </div>
            <div className="space-y-3 lg:col-span-2">
              <h3 className="font-semibold">Modal</h3>
              <Button onClick={() => setModalOpen(true)}>Abrir modal</Button>
              <Modal open={modalOpen} title="Exemplo de modal" onClose={() => setModalOpen(false)}>
                <p>O modal pode ser fechado pelo botão ou pela tecla Escape.</p>
              </Modal>
            </div>
            <div className="lg:col-span-2">
              <h3 className="mb-3 font-semibold">Toast e EmptyState</h3>
              <Toast message="Operação concluída" tone="success" />
              <EmptyState title="Nenhum item encontrado" description="Quando não houver dados, esta mensagem orientará o usuário." />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
