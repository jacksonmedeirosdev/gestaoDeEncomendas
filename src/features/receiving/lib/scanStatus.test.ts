import { describe, expect, it } from 'vitest'
import { getScanItemStatus } from './scanStatus'

describe('getScanItemStatus', () => {
  it('mantém em revisão uma leitura confiante sem morador associado', () => {
    expect(
      getScanItemStatus({ confidence: 0.98 }),
    ).toBe('revisao')
  })

  it('marca como lido somente uma leitura confiante com morador associado', () => {
    expect(
      getScanItemStatus({
        confidence: 0.98,
        residentIdSugerido: 'resident-1',
      }),
    ).toBe('lido')
  })

  it('mantém em revisão uma associação abaixo do limiar', () => {
    expect(
      getScanItemStatus({
        confidence: 0.84,
        residentIdSugerido: 'resident-1',
      }),
    ).toBe('revisao')
  })
})
