import { google } from '@ai-sdk/google'
import { generateText, Output } from 'ai'
import { z } from 'zod'

const resultSchema = z.object({
  rawText: z.string(),
  camposExtraidos: z.object({
    nome: z.string().optional(),
    bloco: z.string().optional(),
    torre: z.string().optional(),
    apartamento: z.string().optional(),
    cep: z.string().optional(),
    transportadora: z.string().optional(),
    trackingCode: z.string().optional(),
  }),
  confidence: z.number().min(0).max(1),
})

function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined

  const statusCode = 'statusCode' in error ? error.statusCode : undefined
  return typeof statusCode === 'number' ? statusCode : undefined
}

function getErrorDetail(error: unknown): string {
  if (!(error instanceof Error)) return ''

  const responseBody = 'responseBody' in error ? error.responseBody : undefined
  let providerMessage: string | undefined
  if (typeof responseBody === 'string') {
    try {
      const parsed: unknown = JSON.parse(responseBody)
      if (parsed && typeof parsed === 'object') {
        const payload = parsed as {
          error?: { message?: unknown } | string
          message?: unknown
          detail?: unknown
        }
        const nestedMessage =
          payload.error && typeof payload.error === 'object'
            ? payload.error.message
            : payload.error
        const message = nestedMessage ?? payload.message ?? payload.detail
        if (typeof message === 'string') providerMessage = message
      }
    } catch {
      providerMessage = responseBody
    }
  }

  return (providerMessage || error.message)
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[chave ocultada]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [token ocultado]')
    .replace(/(api[_-]?key["'=:\s]+)[^,\s"}]+/gi, '$1[chave ocultada]')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, 240)
}

function getProviderErrorMessage(error: unknown): {
  status: number
  message: string
} {
  const statusCode = getErrorStatus(error)
  const detail = getErrorDetail(error)
  const reason = detail ? ` Detalhe informado pelo provedor: ${detail}` : ''

  if (
    statusCode === 429 ||
    /quota|rate.?limit|too many requests/i.test(detail)
  ) {
    return {
      status: 429,
      message: `O limite de uso do serviço de leitura foi atingido. Aguarde e tente novamente.${reason}`,
    }
  }
  if (statusCode === 401 || statusCode === 403) {
    return {
      status: 502,
      message: `O serviço de leitura recusou a autenticação. Verifique a configuração da chave da API.${reason}`,
    }
  }
  if (statusCode === 404) {
    return {
      status: 502,
      message: `O modelo de leitura não foi encontrado ou está indisponível. Verifique a configuração GEMINI_MODEL.${reason}`,
    }
  }
  if (statusCode && statusCode >= 500) {
    return {
      status: 502,
      message: `O provedor de leitura está indisponível no momento.${reason}`,
    }
  }
  if (statusCode === 400) {
    return {
      status: 502,
      message: `O provedor recusou a imagem ou os dados enviados.${reason}`,
    }
  }

  return {
    status: 502,
    message: detail
      ? `Ocorreu uma falha no serviço de leitura: ${detail}`
      : 'O serviço de leitura falhou e não informou o motivo. Tente novamente ou use outra imagem.',
  }
}

export async function POST(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Método não permitido', { status: 405 })
  }

  let image: string
  try {
    const body: unknown = await request.json()
    if (
      !body ||
      typeof body !== 'object' ||
      !('image' in body) ||
      typeof body.image !== 'string' ||
      !body.image.trim()
    ) {
      return new Response(
        JSON.stringify({
          message:
            'Imagem não informada. Selecione ou capture uma foto da etiqueta.',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      )
    }
    image = body.image
  } catch {
    return new Response(
      JSON.stringify({
        message:
          'Corpo da solicitação inválido. Envie novamente a foto da etiqueta.',
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }

  try {
    const modelName =
      process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite'
    const generated = await generateText({
      model: google(modelName),
      output: Output.object({ schema: resultSchema }),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Leia esta etiqueta e extraia somente o texto e os campos do destinatário. Ignore dados do remetente. Não tente associar o nome a um cadastro de moradores.',
            },
            { type: 'file', mediaType: 'image/jpeg', data: image },
          ],
        },
      ],
    })

    if (!generated.output) {
      throw new Error('O modelo não retornou os campos extraídos')
    }

    return new Response(JSON.stringify(generated.output), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('ERRO NO LABEL-READER:', error)
    const failure = getProviderErrorMessage(error)
    return new Response(JSON.stringify({ message: failure.message }), {
      status: failure.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
