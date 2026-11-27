import { describe, expect, it } from 'vitest'
import { seedResidents } from '../../../data/seed'
import {
  classifyConfidence,
  matchResident,
  normalizeResidentName,
} from './matchResident'

describe('matchResident', () => {
  it('normaliza acentos e caixa', () => {
    expect(normalizeResidentName('Érica da Silva')).toBe('erica silva')
  })

  it('classifica os limiares de confiança', () => {
    expect(classifyConfidence(0.85)).toBe('alta')
    expect(classifyConfidence(0.6)).toBe('media')
    expect(classifyConfidence(0.59)).toBe('baixa')
  })

  it('associa Ana pelo nome, bloco e apartamento', () => {
    const match = matchResident(
      { nome: 'Ana Souza', bloco: 'A', apartamento: '101' },
      seedResidents,
    )
    expect(match.residentIdSugerido).toBe('resident-1')
  })

  it('separa homônimos pelo bloco e apartamento', () => {
    const match = matchResident(
      { nome: 'Marcos Lima', bloco: 'C', apartamento: '301' },
      seedResidents,
    )
    expect(match.residentIdSugerido).toBe('resident-7')
  })

  it('vai para revisão quando homônimos não são distinguíveis', () => {
    const match = matchResident({ nome: 'Marcos Lima' }, seedResidents)
    expect(match.residentIdSugerido).toBeUndefined()
  })
})
