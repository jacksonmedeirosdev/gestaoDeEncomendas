import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateText } from 'ai'
import { POST } from './label-reader.ts'

vi.mock('@ai-sdk/google', () => ({
  google: vi.fn(() => 'mock-model'),
}))

vi.mock('ai', () => ({
  generateText: vi.fn(),
  Output: { object: vi.fn(() => ({})) },
}))

afterEach(() => {
  vi.mocked(generateText).mockReset()
  vi.restoreAllMocks()
})

function createRequest() {
  return new Request('http://localhost/api/label-reader', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: 'data:image/jpeg;base64,dGVzdA==' }),
  })
}

describe('POST /api/label-reader', () => {
  it('explica quando a imagem não foi enviada', async () => {
    const request = new Request('http://localhost/api/label-reader', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })

    const response = await POST(request)
    const body = (await response.json()) as { message: string }

    expect(response.status).toBe(400)
    expect(body.message).toContain('Imagem não informada')
  })

  it('informa falha de autenticação e oculta a chave da API', async () => {
    const error = Object.assign(new Error('Falha ao chamar o provedor'), {
      statusCode: 403,
      responseBody: JSON.stringify({
        error: {
          message: 'Chave inválida: AIza123456789012345678901234567890123',
        },
      }),
    })
    vi.mocked(generateText).mockImplementationOnce(() => Promise.reject(error))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const response = await POST(createRequest())
    const body = (await response.json()) as { message: string }

    expect(response.status).toBe(502)
    expect(body.message).toContain('recusou a autenticação')
    expect(body.message).toContain('[chave ocultada]')
    expect(body.message).not.toContain('AIza')
  })

  it('informa a causa de limite de uso com status 429', async () => {
    vi.mocked(generateText).mockImplementationOnce(() =>
      Promise.reject(
        Object.assign(new Error('Quota exceeded'), { statusCode: 429 }),
      ),
    )
    vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const response = await POST(createRequest())
    const body = (await response.json()) as { message: string }

    expect(response.status).toBe(429)
    expect(body.message).toContain('limite de uso')
    expect(body.message).toContain('Quota exceeded')
  })
})
