import { describe, expect, it } from 'vitest'
import { seedResidents } from '../../../data/seed'
import type { Resident } from '../../../types'
import {
  classifyConfidence,
  matchResident,
  normalizeResidentName,
  residentNameMatches,
} from './matchResident'

describe('matchResident', () => {
  it('normaliza acentos e caixa', () => {
    expect(normalizeResidentName('Érica da Silva')).toBe('erica silva')
  })

  it('mantém todos os homônimos e exclui moradores de outro nome', () => {
    const marcosResidents = seedResidents.filter((resident) =>
      residentNameMatches(resident, 'Marcos Lima'),
    )

    expect(marcosResidents.map((resident) => resident.id)).toEqual([
      'resident-6',
      'resident-7',
    ])
    expect(residentNameMatches(seedResidents[0], 'Marcos')).toBe(false)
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

  it('associa pelo primeiro e último nome quando há nomes do meio no cadastro', () => {
    const residents: Resident[] = [
      {
        id: 'resident-joao-a',
        nomeCompleto: 'João Carlos da Silva',
        torre: 'A',
        apartamento: '101',
        telefone: '(11) 90000-0001',
      },
      {
        id: 'resident-joao-b',
        nomeCompleto: 'João Carlos da Silva',
        torre: 'B',
        apartamento: '202',
        telefone: '(11) 90000-0002',
      },
    ]
    const match = matchResident(
      { nome: 'João Silva', torre: 'Torre A', apartamento: 'AP 101' },
      residents,
    )

    expect(match.residentIdSugerido).toBe('resident-joao-a')
    expect(match.enderecoCorrespondenteUnico).toBe(true)
  })

  it('separa homônimos pelo bloco e apartamento', () => {
    const match = matchResident(
      { nome: 'Marcos Lima', bloco: 'C', apartamento: '301' },
      seedResidents,
    )
    expect(match.residentIdSugerido).toBe('resident-7')
  })

  it('resolve nome duplicado com endereço completo e normaliza abreviações', () => {
    const residents: Resident[] = [
      {
        id: 'resident-vanessa-b',
        nomeCompleto: 'Vanessa Cesario de Medeiros',
        bloco: 'B',
        apartamento: '604',
        telefone: '(11) 90000-0004',
      },
      {
        id: 'resident-vanessa-a',
        nomeCompleto: 'Vanessa Cesario de Medeiros',
        bloco: 'A',
        apartamento: '201',
        telefone: '(11) 90000-0120',
      },
    ]
    const match = matchResident(
      {
        nome: 'VANESSA CESARIO DE MEDEIROS',
        bloco: 'Bloco A',
        apartamento: 'Apto 0201',
      },
      residents,
    )

    expect(match.residentIdSugerido).toBe('resident-vanessa-a')
    expect(match.enderecoCorrespondenteUnico).toBe(true)
  })

  it('não escolhe pelo endereço quando o nome não corresponde', () => {
    const residents: Resident[] = [
      {
        id: 'resident-a',
        nomeCompleto: 'Ana Souza',
        bloco: 'A',
        apartamento: '201',
        telefone: '(11) 90000-0001',
      },
    ]
    const match = matchResident(
      { nome: 'Bruno Oliveira', bloco: 'A', apartamento: '201' },
      residents,
    )

    expect(match.residentIdSugerido).toBeUndefined()
    expect(match.enderecoCorrespondenteUnico).toBe(false)
  })

  it('não resolve homônimos sem bloco e apartamento', () => {
    const match = matchResident(
      { nome: 'VANESSA CESARIO DE MEDEIROS' },
      seedResidents,
    )

    expect(match.residentIdSugerido).toBeUndefined()
    expect(match.enderecoCorrespondenteUnico).toBe(false)
  })

  it('associa morador cadastrado por torre mesmo se a etiqueta disser bloco', () => {
    const residents: Resident[] = [
      {
        id: 'resident-torre',
        nomeCompleto: 'Ana Souza',
        torre: 'A',
        apartamento: '101',
        telefone: '(11) 90000-0001',
      },
    ]
    const match = matchResident(
      { nome: 'Ana Souza', bloco: 'A', apartamento: '101' },
      residents,
    )
    expect(match.residentIdSugerido).toBe('resident-torre')
  })

  it('vai para revisão quando homônimos não são distinguíveis', () => {
    const match = matchResident({ nome: 'Marcos Lima' }, seedResidents)
    expect(match.residentIdSugerido).toBeUndefined()
  })
})
