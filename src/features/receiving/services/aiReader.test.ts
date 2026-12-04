import { afterEach, describe, expect, it, vi } from 'vitest'
import { AiReader } from './aiReader'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('AiReader', () => {
  it('associa a leitura ao morador cadastrado usando os campos da etiqueta', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              rawText: 'Destinatário: Ana Souza\nTorre A\nApartamento 101',
              camposExtraidos: { nome: 'Ana Souza' },
              confidence: 0.98,
            }),
            { status: 200 },
          ),
      ),
    )

    const result = await new AiReader('/api/teste').read('imagem')

    expect(result.camposExtraidos.torre).toBe('A')
    expect(result.residentIdSugerido).toBe('resident-1')
    expect(result.confidence).toBeGreaterThanOrEqual(0.85)
  })

  it('usa a lista atual de moradores fornecida ao leitor', async () => {
    const resident = {
      id: 'resident-dynamic',
      nomeCompleto: 'Julia Alves',
      bloco: 'Z',
      apartamento: '901',
      telefone: '(11) 90000-0901',
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              rawText: 'Destinatário: Julia Alves\nBloco Z\nApartamento 901',
              camposExtraidos: {
                nome: 'Julia Alves',
                bloco: 'Z',
                apartamento: '901',
              },
              confidence: 0.98,
            }),
            { status: 200 },
          ),
      ),
    )

    const result = await new AiReader('/api/teste', 15000, () => [
      resident,
    ]).read('imagem')

    expect(result.residentIdSugerido).toBe('resident-dynamic')
  })

  it('não associa automaticamente um nome ausente do cadastro', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              rawText:
                'Destinatário: Pessoa Desconhecida\nBloco X\nApartamento 999',
              camposExtraidos: {
                nome: 'Pessoa Desconhecida',
                bloco: 'X',
                apartamento: '999',
              },
              confidence: 0.98,
            }),
            { status: 200 },
          ),
      ),
    )

    const result = await new AiReader('/api/teste').read('imagem')

    expect(result.residentIdSugerido).toBeUndefined()
    expect(result.confidence).toBeLessThan(0.85)
  })

  it('trata resposta 429 como NETWORK_ERROR', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ message: 'Cota diária do serviço esgotada.' }),
            { status: 429 },
          ),
      ),
    )
    await expect(
      new AiReader('/api/teste').read('imagem'),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      technicalDetail: 'Cota diária do serviço esgotada.',
    })
  })

  it('preserva o motivo informado pelo serviço quando a leitura falha', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              message:
                'O modelo de leitura não foi encontrado. Verifique GEMINI_MODEL.',
            }),
            { status: 502 },
          ),
      ),
    )

    await expect(
      new AiReader('/api/teste').read('imagem'),
    ).rejects.toMatchObject({
      code: 'OCR_FAILED',
      technicalDetail:
        'O modelo de leitura não foi encontrado. Verifique GEMINI_MODEL.',
    })
  })

  it('trata falha de rede como NETWORK_ERROR', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('rede indisponível')
      }),
    )
    await expect(
      new AiReader('/api/teste').read('imagem'),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    })
  })

  it('trata timeout como NETWORK_ERROR', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise((_resolve, reject) => {
            setTimeout(
              () => reject(new DOMException('tempo esgotado', 'AbortError')),
              20,
            )
          }),
      ),
    )
    await expect(
      new AiReader('/api/teste', 5).read('imagem'),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    })
  })
})
