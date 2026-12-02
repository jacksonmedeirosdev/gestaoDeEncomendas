import { useState, type FormEvent } from 'react'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Input } from '../components/ui/Input'
import { getResidentLocation, type Resident } from '../types'
import { useAppStore } from '../store/appStore'

interface ResidentForm {
  nomeCompleto: string
  variacoesNome: string
  bloco: string
  apartamento: string
  telefone: string
}

const emptyForm: ResidentForm = {
  nomeCompleto: '',
  variacoesNome: '',
  bloco: '',
  apartamento: '',
  telefone: '',
}

function createResidentId(residents: Resident[]): string {
  const existingIds = new Set(residents.map((resident) => resident.id))
  const baseId = `resident-${Date.now()}`
  let id = baseId
  let suffix = 1
  while (existingIds.has(id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }
  return id
}

export function ResidentsPage() {
  const residents = useAppStore((state) => state.residents)
  const addResident = useAppStore((state) => state.addResident)
  const [id, setId] = useState(() => createResidentId(residents))
  const [form, setForm] = useState<ResidentForm>(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const updateForm = (field: keyof ResidentForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setError(null)
    setSuccess(null)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const resident: Resident = {
      id,
      nomeCompleto: form.nomeCompleto.trim(),
      variacoesNome: form.variacoesNome
        .split(/[,\n]/)
        .map((name) => name.trim())
        .filter(Boolean),
      bloco: form.bloco.trim(),
      apartamento: form.apartamento.trim(),
      telefone: form.telefone.trim(),
    }

    if (!resident.nomeCompleto || !resident.bloco || !resident.apartamento || !resident.telefone) {
      setError('Preencha nome, bloco, apartamento e telefone.')
      return
    }

    if (!addResident(resident)) {
      setError('Não foi possível cadastrar o morador. Tente novamente.')
      return
    }

    setForm(emptyForm)
    setId(createResidentId(useAppStore.getState().residents))
    setSuccess(`Morador ${resident.nomeCompleto} cadastrado com sucesso.`)
  }

  return (
    <PageContainer
      title="Cadastro de moradores"
      description="Cadastre os moradores que poderão ser associados às encomendas."
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-spidey-mist bg-surface p-4 sm:p-6"
        >
          <h2 className="text-lg font-bold text-secondary">Novo morador</h2>
          <p className="text-sm text-text">
            O identificador é gerado automaticamente ao salvar.
          </p>
          <Input label="ID" value={id} readOnly />
          <Input label="Nome completo" value={form.nomeCompleto} onChange={(event) => updateForm('nomeCompleto', event.target.value)} required autoComplete="name" />
          <Input
            label="Variações do nome (opcional)"
            value={form.variacoesNome}
            onChange={(event) => updateForm('variacoesNome', event.target.value)}
            placeholder="Ex.: Ana S., A. Souza"
            aria-describedby="variacoes-ajuda"
          />
          <p id="variacoes-ajuda" className="-mt-3 text-xs text-text">
            Separe os nomes alternativos por vírgula ou quebra de linha.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Bloco" value={form.bloco} onChange={(event) => updateForm('bloco', event.target.value)} required />
            <Input label="Apartamento" value={form.apartamento} onChange={(event) => updateForm('apartamento', event.target.value)} required />
          </div>
          <Input label="Telefone" type="tel" autoComplete="tel" value={form.telefone} onChange={(event) => updateForm('telefone', event.target.value)} required />
          {error && (
            <p role="alert" className="text-sm font-semibold text-status-error">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="text-sm font-semibold text-secondary">
              {success}
            </p>
          )}
          <Button type="submit">Cadastrar morador</Button>
        </form>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-secondary">
            Moradores cadastrados ({residents.length})
          </h2>
          {residents.length === 0 ? (
            <EmptyState
              title="Nenhum morador cadastrado"
              description="Use o formulário para adicionar o primeiro morador."
            />
          ) : (
            <ul className="space-y-3">
              {residents.map((resident) => {
                const location = getResidentLocation(resident)
                return (
                  <li
                    key={resident.id}
                    className="rounded-xl border border-spidey-mist bg-surface p-4"
                  >
                    <h3 className="font-bold text-secondary">{resident.nomeCompleto}</h3>
                    <p className="text-sm text-text">
                      {location.type === 'bloco' ? 'Bloco' : 'Torre'} {location.value} ·
                      {' '}Apto {resident.apartamento}
                    </p>
                    <p className="text-sm text-text">Telefone: {resident.telefone}</p>
                    {resident.variacoesNome && resident.variacoesNome.length > 0 && (
                      <p className="text-sm text-text">
                        Variações: {resident.variacoesNome.join(', ')}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-text">ID: {resident.id}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </PageContainer>
  )
}
