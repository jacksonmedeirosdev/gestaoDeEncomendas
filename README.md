# Encomendas na Portaria

Sistema de recebimento e entrega de encomendas para portarias de prédios.
Stack: React + TypeScript + Tailwind CSS (Vite). MVP sem banco de dados:
todo o estado fica em memória e é perdido ao atualizar a página.

## Como rodar

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # checagem de tipos + build de produção
```

Para habilitar a leitura por IA durante o desenvolvimento, crie `.env.local`
na raiz do projeto e configure a chave do Google AI Studio:

```env
GOOGLE_GENERATIVE_AI_API_KEY=sua-chave
GEMINI_MODEL=gemini-3.5-flash-lite
```

O endpoint local `/api/label-reader` roda no servidor Vite. A chave fica no
servidor e não deve ser adicionada ao código do navegador nem commitada.

## Estrutura de pastas

Segue a seção 9.2 do PRD: `src/app`, `src/components`, `src/features`,
`src/store`, `src/types`, `src/data`, `src/utils` e `src/errors`.
Pastas ainda vazias contêm um `.gitkeep`.

> O README completo (usuários de teste e limitações) é entregue na T37.
