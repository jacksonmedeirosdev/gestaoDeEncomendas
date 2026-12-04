import { getResidentLocation, type Resident, type ResidentCandidate } from '../../../types'
import type { ExtractedLabelFields } from '../../../types'

export interface ResidentMatch {
  residentIdSugerido?: string
  confidence: number
  enderecoCorrespondenteUnico: boolean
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

  const leftTokens = left.split(' ')
  const rightTokens = right.split(' ')
  const firstAndLastMatch =
    leftTokens.length >= 2 &&
    rightTokens.length >= 2 &&
    leftTokens[0] === rightTokens[0] &&
    leftTokens[leftTokens.length - 1] === rightTokens[rightTokens.length - 1]

  if (firstAndLastMatch) return 0.95

  const distance = levenshtein(left, right)
  return 1 - distance / Math.max(left.length, right.length)
}

export function residentNameMatches(
  resident: Resident,
  extractedName: string,
): boolean {
  const extractedTokens = normalizeResidentName(extractedName).split(' ').filter(Boolean)
  if (extractedTokens.length === 0) return false

  const residentNames = [resident.nomeCompleto, ...(resident.variacoesNome ?? [])]
  return residentNames.some((name) => {
    const residentTokens = normalizeResidentName(name).split(' ')
    return extractedTokens.every((token) => residentTokens.includes(token))
  })
}

function normalizeResidentLocation(value: string): string {
  return normalizeResidentName(
    value.replace(/^\s*(?:bloco|blc|blk|bc|torre|torr?|tr)\s*[:.-]?\s*/i, ''),
  )
}

function normalizeApartment(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^\s*(?:apartamento|apto|apt|ap)\s*\.?\s*/i, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/^0+(?=\d)/, '')
}

export function matchResident(
  fields: ExtractedLabelFields,
  residents: Resident[],
): ResidentMatch {
  if (!fields.nome) {
    return {
      confidence: 0,
      enderecoCorrespondenteUnico: false,
      candidatosAlternativos: [],
    }
  }

  const candidates = residents.map((resident) => {
    const names = [resident.nomeCompleto, ...(resident.variacoesNome ?? [])]
    const nameScore = Math.max(
      ...names.map((name) => nameSimilarity(fields.nome ?? '', name)),
    )
    let score = nameScore
    const labelLocation = fields.bloco || fields.torre
    const residentLocation = getResidentLocation(resident).value
    const locationMatches =
      Boolean(labelLocation) &&
      normalizeResidentLocation(labelLocation ?? '') ===
        normalizeResidentLocation(residentLocation)
    const apartmentMatches =
      Boolean(fields.apartamento) &&
      normalizeApartment(fields.apartamento ?? '') ===
        normalizeApartment(resident.apartamento)

    if (locationMatches) {
      score = Math.min(1, score + 0.08)
    }
    if (apartmentMatches) {
      score = Math.min(1, score + 0.12)
    }

    return {
      residentId: resident.id,
      nameScore: Number(nameScore.toFixed(3)),
      score: Number(score.toFixed(3)),
      addressMatches: Boolean(locationMatches && apartmentMatches),
    }
  })

  candidates.sort((left, right) => {
    if (left.addressMatches !== right.addressMatches) {
      return left.addressMatches ? -1 : 1
    }
    return right.score - left.score
  })
  const top = candidates[0]
  const second = candidates[1]

  if (!top) {
    return {
      confidence: 0,
      enderecoCorrespondenteUnico: false,
      candidatosAlternativos: [],
    }
  }

  const addressMatchCount = candidates.filter(
    (candidate) => candidate.addressMatches,
  ).length
  const enderecoCorrespondenteUnico =
    top.addressMatches && addressMatchCount === 1 && top.nameScore >= 0.85
  const conflict =
    Boolean(top.residentId) &&
    Boolean(second) &&
    top.score === second?.score &&
    !enderecoCorrespondenteUnico

  return {
    residentIdSugerido:
      top.nameScore >= 0.85 && top.score >= 0.85 && !conflict
        ? top.residentId
        : undefined,
    confidence: top.score,
    enderecoCorrespondenteUnico,
    candidatosAlternativos: candidates
      .filter((candidate) => candidate.residentId !== top.residentId)
      .slice(0, 4),
  }
}

export function classifyConfidence(confidence: number): 'alta' | 'media' | 'baixa' {
  if (confidence >= 0.85) return 'alta'
  if (confidence >= 0.6) return 'media'
  return 'baixa'
}
