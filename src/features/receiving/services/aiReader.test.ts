import { afterEach, describe, expect, it, vi } from 'vitest'
import { AiReader } from './aiReader'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('AiReader', () => {
  it('trata resposta 429 como NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn(async () =>
      new Response(null, { status: 429 }),
    ))
    await expect(new AiReader('/api/teste').read('imagem')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    })
  })

  it('trata falha de rede como NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('rede indisponível')
    }))
    await expect(new AiReader('/api/teste').read('imagem')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    })
  })

  it('trata timeout como NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn(
      () => new Promise((_resolve, reject) => {
        setTimeout(() => reject(new DOMException('tempo esgotado', 'AbortError')), 20)
      }),
    ))
    await expect(new AiReader('/api/teste', 5).read('imagem')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    })
  })
})
