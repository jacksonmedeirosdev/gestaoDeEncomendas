import { getResidentLocation, type Resident, type ResidentCandidate } from '../../../types'
import type { ExtractedLabelFields } from '../../../types'

export interface ResidentMatch {
  residentIdSugerido?: string
  confidence: number
  candidatosAlternativos: ResidentCandidate[]
}

export function normalizeResidentName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(?:de|da|do|dos|das)\b/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function levenshtein(a: string, b: string): number {
  const matrix = Array.from({ length: b.length + 1 }, (_, row) =>
    Array.from({ length: a.length + 1 }, (_, column) =>
      row === 0 ? column : column === 0 ? row : 0,
    ),
  )

  for (let row = 1; row <= b.length; row++) {
    for (let column = 1; column <= a.length; column++) {
      matrix[row][column] =
        a[column - 1] === b[row - 1]
          ? matrix[row - 1][column - 1]
          : 1 + Math.min(
              matrix[row - 1][column - 1],
              matrix[row][column - 1],
              matrix[row - 1][column],
            )
    }
  }
  return matrix[b.length][a.length]
}

export function nameSimilarity(a: string, b: string): number {
  const left = normalizeResidentName(a)
  const right = normalizeResidentName(b)
  if (!left || !right) return 0
  const distance = levenshtein(left, right)
  return 1 - distance / Math.max(left.length, right.length)
}

export function matchResident(
  fields: ExtractedLabelFields,
  residents: Resident[],
): ResidentMatch {
  if (!fields.nome) {
    return { confidence: 0, candidatosAlternativos: [] }
  }

  const candidates = residents.map((resident) => {
    const names = [resident.nomeCompleto, ...(resident.variacoesNome ?? [])]
    let score = Math.max(...names.map((name) => nameSimilarity(fields.nome ?? '', name)))
    const labelLocation = fields.bloco ?? fields.torre
    const residentLocation = getResidentLocation(resident).value

    if (labelLocation && normalizeResidentName(labelLocation) === normalizeResidentName(residentLocation)) {
      score = Math.min(1, score + 0.08)
    }
    if (
      fields.apartamento &&
      fields.apartamento === resident.apartamento
    ) {
      score = Math.min(1, score + 0.12)
    }

    return { residentId: resident.id, score: Number(score.toFixed(3)) }
  })

  candidates.sort((left, right) => {
    const leftResident = residents.find((resident) => resident.id === left.residentId)
    const rightResident = residents.find((resident) => resident.id === right.residentId)
    const labelLocation = fields.bloco ?? fields.torre
    const leftExact =
      Boolean(labelLocation) &&
      Boolean(fields.apartamento) &&
      normalizeResidentName(labelLocation ?? '') ===
        normalizeResidentName(leftResident ? getResidentLocation(leftResident).value : '') &&
      fields.apartamento === leftResident?.apartamento
    const rightExact =
      Boolean(labelLocation) &&
      Boolean(fields.apartamento) &&
      normalizeResidentName(labelLocation ?? '') ===
        normalizeResidentName(rightResident ? getResidentLocation(rightResident).value : '') &&
      fields.apartamento === rightResident?.apartamento
    if (leftExact !== rightExact) return leftExact ? -1 : 1
    return right.score - left.score
  })
  const top = candidates[0]
  const second = candidates[1]

  if (!top) return { confidence: 0, candidatosAlternativos: [] }

  const topResident = residents.find((resident) => resident.id === top.residentId)
  const labelLocation = fields.bloco ?? fields.torre
  const addressUnambiguouslyMatchesTop =
    Boolean(topResident) &&
    Boolean(labelLocation) &&
    Boolean(fields.apartamento) &&
    normalizeResidentName(labelLocation ?? '') ===
      normalizeResidentName(topResident ? getResidentLocation(topResident).value : '') &&
    fields.apartamento === topResident?.apartamento
  const conflict =
    Boolean(top.residentId) &&
    Boolean(second) &&
    top.score === second?.score &&
    !addressUnambiguouslyMatchesTop

  return {
    residentIdSugerido: top.score >= 0.85 && !conflict ? top.residentId : undefined,
    confidence: top.score,
    candidatosAlternativos: candidates.filter((candidate) => candidate.residentId !== top.residentId).slice(0, 4),
  }
}

export function classifyConfidence(confidence: number): 'alta' | 'media' | 'baixa' {
  if (confidence >= 0.85) return 'alta'
  if (confidence >= 0.6) return 'media'
  return 'baixa'
}
