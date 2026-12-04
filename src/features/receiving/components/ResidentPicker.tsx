import { useMemo, useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { getResidentLocation, type Resident } from '../../../types'
import { normalizeResidentName, residentNameMatches } from '../lib/matchResident'

interface ResidentPickerProps {
  residents: Resident[]
  recognizedName?: string
  value?: string
  onChange: (residentId: string) => void
}

export function ResidentPicker({
  residents,
  recognizedName,
  value,
  onChange,
}: ResidentPickerProps) {
  const [search, setSearch] = useState('')
  const matches = useMemo(() => {
    const normalizedSearch = normalizeResidentName(search)
    return residents.filter((resident) => {
      if (
        recognizedName &&
        !residentNameMatches(resident, recognizedName)
      ) {
        return false
      }

      const searchableText = normalizeResidentName(
        `${resident.nomeCompleto} ${getResidentLocation(resident).value} ${resident.apartamento}`,
      )
      return searchableText.includes(normalizedSearch)
    })
  }, [recognizedName, residents, search])

  return (
    <div className="space-y-2">
      <Input
        label="Buscar morador"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Refinar por nome, bloco/torre ou apartamento"
      />
      <label className="block text-sm font-semibold text-text" htmlFor="resident-picker">Morador</label>
      <select
        id="resident-picker"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full rounded-lg border border-spidey-mist bg-surface px-3 text-text"
      >
        <option value="">Selecione um morador</option>
        {matches.map((resident) => {
          const location = getResidentLocation(resident)
          const locationLabel = location.type === 'torre' ? 'Torre' : 'Bloco'
          return (
            <option key={resident.id} value={resident.id}>
              {resident.nomeCompleto} - {locationLabel} {location.value}, apt. {resident.apartamento}
            </option>
          )
        })}
      </select>
      {matches.length === 0 && (
        <p role="status" className="text-sm text-text">
          Nenhum morador corresponde ao nome reconhecido e à busca.
        </p>
      )}
    </div>
  )
}
