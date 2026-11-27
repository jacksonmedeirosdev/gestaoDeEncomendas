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

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Portaria | `portaria@teste.com` | `123456` |
| Morador | `morador@teste.com` | `123456` |

O morador de teste está associado à residente **Ana Souza**, bloco/torre A, apartamento 101.

## Comandos

```bash
npm test       # testes unitários
npm run lint   # lint
npm run build  # typecheck + build de produção
npm run dev    # servidor de desenvolvimento
```

## Limitações do MVP

- Não há banco de dados: usuários, moradores, lotes, encomendas e notificações ficam em memória.
- Atualizar ou fechar a página perde o estado da sessão.
- As fotos ficam em memória apenas durante o lote e são removidas ao confirmar.
- OCR com IA depende de chave configurada no servidor; sem ela, o fluxo usa os motores locais e pode exigir revisão manual.
- A aplicação foi preparada para celular, mas a captura real pode depender de HTTPS ou localhost e do suporte do navegador.

## Checklist de aceite

- [ ] 1. Entradas dos perfis estão protegidas e mostram apenas dados do próprio perfil.
- [ ] 2. É possível capturar pacotes em sequência sem aguardar a leitura de cada um.
- [ ] 3. Cada item mostra status em tempo real.
- [ ] 4. O resumo mostra total e agrupamento por morador.
- [ ] 5. Itens sem correspondência ou baixa confiança são destacados e corrigíveis.
- [ ] 6. Nenhuma notificação é criada antes da confirmação.
- [ ] 7. Após confirmar, encomenda e notificação aparecem ao morador certo.
- [ ] 8. A retirada muda o status para entregue e aparece no histórico.
- [ ] 9. Falha em um OCR não impede os demais itens.
- [ ] 10. Estrutura, types, erros e pontos de regra seguem o padrão do projeto.

O roteiro manual completo está em [docs/e2e.md](docs/e2e.md). A calibração manual está em [docs/calibration.md](docs/calibration.md).
