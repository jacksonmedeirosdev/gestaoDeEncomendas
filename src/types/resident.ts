interface ResidentFields {
  id: string
  nomeCompleto: string
  variacoesNome?: string[]
  apartamento: string
  telefoneFicticio: string
}

export type Resident = ResidentFields & (
  | { bloco: string; torre?: never }
  | { torre: string; bloco?: never }
)

export function getResidentLocation(
  resident: Resident,
): { type: 'bloco' | 'torre'; value: string } {
  if (resident.bloco !== undefined) {
    return { type: 'bloco', value: resident.bloco }
  }
  return { type: 'torre', value: resident.torre }
}
