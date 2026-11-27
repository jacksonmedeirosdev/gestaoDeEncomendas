import { useMemo, useState } from 'react'
import { Input } from '../../../components/ui/Input'
import type { Resident } from '../../../types'

interface ResidentPickerProps {
  residents: Resident[]
  value?: string
  onChange: (residentId: string) => void
}

export function ResidentPicker({ residents, value, onChange }: ResidentPickerProps) {
  const [search, setSearch] = useState('')
  const matches = useMemo(() => {
    const normalized = search.toLowerCase()
    return residents.filter((resident) =>
      `${resident.nomeCompleto} ${resident.bloco} ${resident.apartamento}`
        .toLowerCase()
        .includes(normalized),
    )
  }, [residents, search])

  return (
    <div className="space-y-2">
      <Input
        label="Buscar morador"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Nome, bloco ou apartamento"
      />
      <label className="block text-sm font-semibold text-text" htmlFor="resident-picker">Morador</label>
      <select
        id="resident-picker"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full rounded-lg border border-spidey-mist bg-surface px-3 text-text"
      >
        <option value="">Selecione um morador</option>
        {matches.map((resident) => (
          <option key={resident.id} value={resident.id}>
            {resident.nomeCompleto} - Bloco {resident.bloco}, apt. {resident.apartamento}
          </option>
        ))}
      </select>
    </div>
  )
}
