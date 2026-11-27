import { describe, expect, it } from 'vitest'
import { MockLabelReader } from './mockLabelReader'

describe('MockLabelReader', () => {
  it('retorna leitura de sucesso tipada', async () => {
    const result = await new MockLabelReader().read('foto-sucesso')
    expect(result.confidence).toBeGreaterThanOrEqual(0.85)
    expect(result.residentIdSugerido).toBe('resident-1')
  })

  it('retorna baixa confiança', async () => {
    const result = await new MockLabelReader().read('foto-baixa')
    expect(result.confidence).toBeLessThan(0.6)
  })

  it('gera erro em leitura simulada', async () => {
    await expect(new MockLabelReader().read('foto-erro')).rejects.toThrow()
  })
})
