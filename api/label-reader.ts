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

export async function POST(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Método não permitido', { status: 405 })
  }

  try {
    const body = (await request.json()) as { image?: string }
    if (!body.image) {
      return new Response(JSON.stringify({ message: 'Imagem não informada' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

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
            { type: 'file', mediaType: 'image/jpeg', data: body.image },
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
    console.error('ERRO NO LABEL-READER:', error); 
    const message = (error instanceof Error ? error.message : 'Falha no provedor')
      .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]')
    if (message.includes('429') || message.toLowerCase().includes('rate')) {
      return new Response(JSON.stringify({ message: 'Limite excedido' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    return new Response(JSON.stringify({ message: 'Falha no leitor por IA' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
