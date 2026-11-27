Fase 0: Fundação (T01 a T08)
[x] T01: Criar o projeto base
    ◦ Entregáveis: projeto Vite + React + TypeScript (strict), Tailwind, React Router e Zustand instalados; pastas da seção 9.2 criadas.
    ◦ Validações:
        [x] npm run dev abre a página inicial sem erros no console
        [x] tsc --noEmit passa com strict: true
        [x] A estrutura de pastas confere com a seção 9.2
        [x] Uma classe Tailwind de teste altera o visual na tela
[ ] T02: Qualidade de código (ESLint, Prettier e testes)
    ◦ Entregáveis: ESLint, Prettier e Vitest configurados; scripts lint, format, typecheck e test.
    ◦ Validações:
        [ ] Os quatro scripts rodam sem erro
        [ ] Um any de teste é barrado pelo ESLint
        [ ] Existe ao menos um teste de exemplo passando
[ ] T03: Tema de cores do Tailwind
    ◦ Entregáveis: paleta spidey-* e tokens semânticos (seção 9.4) em um único arquivo de tema; página temporária /styleguide com as cores.
    ◦ Validações:
        [ ] Os hex da página conferem com a seção 9.4
        [ ] Trocar um token semântico em um só lugar muda o visual inteiro
        [ ] Os status aparecem com as cores definidas
[ ] T04: Types do domínio
    ◦ Entregáveis: todos os types da seção 6 em src/types/, com exportação central.
    ◦ Validações:
        [ ] Compila sem erros
        [ ] Nenhum type fora de src/types/
        [ ] Você revisou os campos de Package, ScanItem, ScanResult e ReceiveBatch
[ ] T05: Erros, logger e ErrorBoundary
    ◦ Entregáveis: AppError, catálogo de códigos e mensagens, logger e ErrorBoundary global.
    ◦ Validações:
        [ ] Um erro forçado em página de teste mostra a tela de fallback amigável
        [ ] O teste unitário de AppError passa
        [ ] As mensagens ao usuário estão em português e sem detalhe técnico
[x] T06: Dados de teste (seed)
    ◦ Entregáveis: 1 porteiro, 1 morador e 10 moradores fictícios, incluindo 2 homônimos, nomes com acento e nomes abreviados para testar o match.
    ◦ Validações:
        [x] Os dados estão tipados com os types da T04
        [x] Existem casos de homônimo e de nome abreviado
        [x] Nenhum dado real de pessoa
[x] T07: Store global em memória
    ◦ Entregáveis: store Zustand com fatias auth, residents, batch, packages e notifications, carregada com o seed; actions tipadas.
    ◦ Validações:
        [x] O seed é carregado ao abrir o app
        [x] Testes unitários das actions passam
        [x] Atualizar a página reinicia o estado (comportamento esperado do MVP)
[x] T08: Componentes de UI base
    ◦ Entregáveis: Button, Input, StatusBadge, Modal, Toast, Spinner e EmptyState, todos exibidos em /styleguide.
    ◦ Validações:
        [x] Cada componente aparece em todas as variantes (normal, carregando, desabilitado, erro)
        [x] Usam apenas tokens do tema
        [x] Navegação por teclado funciona e o foco é visível
Fase 1: Autenticação e layouts (T09 a T12)
[x] T09: Serviço de autenticação mock
    ◦ Entregáveis: authService com os usuários de teste, fatia auth no store e hook useAuth.
    ◦ Validações:
        [x] Login correto retorna o usuário e o perfil
        [x] Credenciais inválidas lançam AppError com código AUTH_INVALID
        [x] Testes unitários passam
[x] T10: Tela de login
    ◦ Entregáveis: ProfileSelector (Portaria ou Morador) e LoginForm com validação e mensagens de erro.
    ◦ Validações:
        [x] Login do porteiro e do morador funcionam
        [x] Campos vazios e senha errada mostram mensagens claras
        [x] Layout correto no celular e no desktop, com as cores do tema
[x] T11: Rotas e proteção por perfil
    ◦ Entregáveis: mapa de rotas da seção 9.1 e ProtectedRoute, com páginas placeholder.
    ◦ Validações:
        [x] Morador não acessa rotas /portaria/* e porteiro não acessa /morador/*
        [x] Sem login, qualquer rota protegida volta para /login
        [x] Após o login, cada perfil cai no seu painel
[x] T12: Layouts da portaria e do morador
    ◦ Entregáveis: Header, Sidebar, PageContainer, botão de sair e menu de cada perfil.
    ◦ Validações:
        [x] Logout limpa a sessão e volta ao login
        [x] O menu muda conforme o perfil
        [x] O layout é responsivo (celular, tablet e desktop)
Fase 2: Núcleo de leitura (T13 a T21)
[x] T13: Pré-processamento de imagem
    ◦ [x] Redimensiona a imagem a até 1600 px.
    ◦ [x] Converte para escala de cinza e aumenta contraste.
    ◦ [x] Gera miniatura comprimida.
    ◦ [x] Rejeita imagens vazias ou inválidas com INVALID_IMAGE.
    ◦ [x] Testes unitários de validação.
    ◦ Entregáveis: imagePreprocess (redimensionar a ~1600 px, escala de cinza, contraste) e geração de miniatura, em lib/.
    ◦ Validações:
        [x] Uma foto de teste sai menor, em cinza e legível
        [x] Entradas inválidas lançam INVALID_IMAGE
        [x] Testes unitários passam
[x] T14: Captura de foto
    ◦ [x] CameraCapture usa câmera traseira preferencialmente.
    ◦ [x] Informa quando HTTPS/localhost não está disponível.
    ◦ [x] Permissão negada apresenta alternativa de upload.
    ◦ [x] Upload válida o arquivo antes de continuar.
    ◦ [x] CameraCapture devolve apenas o arquivo capturado.
    ◦ Entregáveis: CameraCapture com acesso à câmera e alternativa por upload de arquivo; hook useCamera.
    ◦ Validações:
        [x] Funciona no celular, com a câmera traseira
        [x] Permissão negada mostra mensagem e oferece o upload
        [x] O componente devolve só o arquivo, sem conhecer OCR
[x] T15: Contrato LabelReader e leitor simulado
    ◦ [x] Interface única LabelReader.
    ◦ [x] Leitor mock retorna sucesso.
    ◦ [x] Leitor mock retorna baixa confiança.
    ◦ [x] Leitor mock simula falha.
    ◦ [x] Testes unitários das variantes.
    ◦ Entregáveis: interface LabelReader e um leitor simulado que devolve dados fictícios com atraso e falhas aleatórias, para testar o fluxo antes do OCR real.
    ◦ Validações:
        [x] O contrato retorna ScanResult tipado
        [x] O leitor simulado produz sucesso, baixa confiança e erro
        [x] Trocar de leitor não exige mudar componentes
[x] T16: Parsing da etiqueta
    ◦ [x] Prioriza dados após destinatário/para.
    ◦ [x] Extrai nome, bloco, apartamento e CEP.
    ◦ [x] Ignora dados do remetente.
    ◦ [x] Texto sem dados úteis retorna campos vazios.
    ◦ [x] Ao menos cinco textos fictícios cobertos por testes.
    ◦ Entregáveis: parseLabel (nome, bloco, apartamento, CEP) a partir de texto bruto, priorizando o bloco "Destinatário".
    ◦ Validações:
        [x] Testes com ao menos 5 textos de etiqueta fictícios passam
        [x] Ignora os dados do remetente
        [x] Texto sem dados úteis não quebra, apenas retorna vazio
[x] T17: Associação ao morador (match)
    ◦ [x] Normalização sem acento e caixa baixa.
    ◦ [x] Similaridade difusa por Levenshtein.
    ◦ [x] Limiares alta, média e baixa.
    ◦ [x] Desempate por bloco e apartamento.
    ◦ [x] Homônimos ambiguos ficam em revisão.
    ◦ [x] Testes unitários.
    ◦ Entregáveis: matchResident com normalização (sem acento, caixa baixa), similaridade difusa, pontuação de confiança e desempate por bloco e apartamento.
    ◦ Validações:
        [x] Os limiares 0,85 e 0,6 classificam alta, média e baixa confiança
        [x] Homônimos são separados por bloco e apartamento, ou vão para revisão
        [x] Testes unitários passam
[x] T18: Leitor Tesseract em Web Worker
    ◦ [x] TesseractReader segue LabelReader.
    ◦ [x] Pré-processamento é aplicado antes da leitura.
    ◦ [x] Texto é enviado ao parser e ao match.
    ◦ [x] O OCR roda em worker oferecido pela biblioteca.
    ◦ [x] Falha gera OCR_FAILED sem derrubar a interface.
    ◦ [x] Integra fallback por IA abaixo do limiar.
    ◦ Entregáveis: tesseractReader que segue o contrato da T15, integrado ao pré-processamento, parsing e match.
    ◦ Validações:
        [x] Com 5 etiquetas reais ou impressas, você confere o resultado e a confiança
        [x] A interface não trava durante a leitura
        [x] Falha do motor gera OCR_FAILED sem derrubar o app
[x] T19: Fila de leitura (ScanQueue)
    ◦ [x] Concorrência máxima configurável, padrão 3.
    ◦ [x] Callbacks de início, sucesso, erro e fila vazia.
    ◦ [x] Retry automático máximo de 2.
    ◦ [x] Retry manual e cancelamento de itens.
    ◦ [x] Falha de um item não interrompe os demais.
    ◦ [x] Testes de concorrência, erro e cancelamento.
    ◦ Entregáveis: fila com concorrência limitada (3), callbacks onItemStart, onItemSuccess, onItemError, onQueueDrain, retry (máx. 2) e cancelamento.
    ◦ Validações:
        [x] Com 20 itens, no máximo 3 rodam ao mesmo tempo
        [x] Um item com erro não interrompe os demais
        [x] Retry e cancelamento funcionam
        [x] Testes unitários passam
[x] T20: Hook useScanQueue ligado ao store
    ◦ [x] enqueue, retry e cancel expostos pelo hook.
    ◦ [x] Callbacks atualizam status e resultado no store.
    ◦ [x] Captura adiciona itens sem esperar a leitura anterior.
    ◦ [x] Componentes não implementam lógica da fila.
    ◦ Entregáveis: useScanQueue e useBatch conectando a fila à fatia batch.
    ◦ Validações:
        [x] Os callbacks atualizam o status de cada item no store
        [x] Adicionar um item não espera o anterior terminar
        [x] O componente só consome o hook, sem lógica de fila
[x] T21: Leitor por IA gratuita e endpoint intermediário
    ◦ [x] AiReader consulta somente /api/label-reader.
    ◦ [x] Endpoint usa Gemini por Vercel AI SDK.
    ◦ [x] Schema Zod valida saída estruturada.
    ◦ [x] Nome do modelo configurado por variável.
    ◦ [x] Chave permanece fora do navegador.
    ◦ [x] Fallback ativo somente abaixo de 0,6.
    ◦ [x] Timeout, rede e 429 geram AppError tratado.
    ◦ Entra no MVP com a IA gratuita da seção 4.2.1 (estratégia B ou C, a definir). Entregáveis: aiReader (Vercel AI SDK com o provedor do Gemini, camada gratuita) com saída estruturada por schema, nome do modelo em configuração, endpoint intermediário e fallback quando a confiança do Tesseract for baixa.
    ◦ Validações:
        [x] A chave da API não aparece no código do navegador nem nas requisições do front-end
        [x] O fallback só é chamado abaixo do limiar de confiança
        [x] Falha de rede, timeout ou limite de uso da camada gratuita (erro 429) gera erro tratado, com nova tentativa espaçada
Fase 3: Fluxo em lote (T22 a T26)
[x] T22: Captura contínua de pacotes
    ◦ Entregáveis: tela /portaria/receber com PackageCaptureStepper (foto da etiqueta, depois foto do pacote) que envia o item à fila e já libera o próximo.
    ◦ Validações:
        [x] Dá para fotografar 10 pacotes em sequência sem esperar a leitura
        [x] Só envia à fila quando as duas fotos existirem
        [x] É possível refazer uma foto antes de enviar
[x] T23: Lista da fila em tempo real
    ◦ Entregáveis: ScanQueueList e ScanItemCard com miniaturas, status (na_fila, lendo, lido, revisao, erro) e morador sugerido.
    ◦ Validações:
        [x] O status de cada item muda sozinho, sem recarregar
        [x] Os status têm cor e também ícone ou texto
        [x] A lista continua fluida com 20 itens
[x] T24: Correção e ações no item
    ◦ Entregáveis: ações de refazer leitura, remover e tentar de novo; ResidentPicker com busca para escolher o morador manualmente.
    ◦ Validações:
        [x] Item sem correspondência pode ser associado manualmente
        [x] Item com erro pode ser lido de novo ou removido
        [x] A busca encontra por nome, bloco e apartamento
[x] T25: Resumo do lote
    ◦ Entregáveis: tela /portaria/receber/resumo com BatchSummary (total de pacotes lidos) e ResidentGroupList (agrupado por morador), com itens problemáticos em destaque.
    ◦ Validações:
        [x] A quantidade total confere com os pacotes fotografados
        [x] A lista por morador soma o mesmo total
        [x] O botão de confirmar fica bloqueado enquanto houver item sem morador
[x] T26: Confirmação do lote
    ◦ Entregáveis: ação que cria as encomendas com status pendente, registra data e hora de recebimento e encerra o lote.
    ◦ Validações:
        [x] Antes de confirmar, nenhuma encomenda nem notificação é criada
        [x] Depois de confirmar, as encomendas aparecem como pendente para os moradores certos
        [x] O lote é limpo e libera as fotos da memória
Refinamento da Fase 3 — associação do morador após a leitura
    ◦ [x] Associar campos extraídos pela IA à lista de moradores cadastrados, usando nome, bloco/torre e apartamento.
    ◦ [x] Marcar como revisão quando não houver associação segura, mesmo com alta confiança de leitura do texto.
    ◦ [x] Só marcar como lido quando houver morador associado com confiança suficiente.
    ◦ [x] Informar quando o morador não for encontrado com segurança e permitir seleção manual.
    ◦ [x] Testar associação de morador cadastrado e nome ausente do cadastro.
    ◦ [ ] Validar manualmente a associação e a mensagem na tela de recebimento.
Fase 4: Notificações e entrega (T27 a T32)
[ ] T27: Serviço de notificações
    ◦ Entregáveis: notificationService e fatia notifications; uma notificação agrupada por morador, disparada na confirmação do lote (T26).
    ◦ Validações:
        [ ] Morador com 3 pacotes no lote recebe 1 notificação ("Você tem 3 encomendas na portaria")
        [ ] Nada é enviado antes da confirmação
        [ ] Testes unitários passam
[ ] T28: Painel do morador
    ◦ Entregáveis: MyPackagesList (pendentes) e NotificationList com contador de não lidas e marcar como lida.
    ◦ Validações:
        [ ] O morador vê só as próprias encomendas e notificações
        [ ] O contador de não lidas atualiza ao ler
        [ ] Estado vazio exibe mensagem amigável
[ ] T29: Pendentes na portaria
    ◦ Entregáveis: PendingList em /portaria/pendentes com busca por nome, bloco e apartamento.
    ◦ Validações:
        [ ] A busca filtra em tempo real
        [ ] Mostra miniatura do pacote e data de recebimento
        [ ] Estado vazio exibe mensagem amigável
[ ] T30: Registro de entrega
    ◦ Entregáveis: DeliverModal e ação que muda a encomenda de pendente para entregue, com data e hora e quem retirou (opcional).
    ◦ Validações:
        [ ] É possível entregar várias encomendas do mesmo morador de uma vez
        [ ] O status muda e a encomenda sai de pendentes
        [ ] O morador vê a encomenda no histórico
[ ] T31: Históricos
    ◦ Entregáveis: /portaria/historico e /morador/historico com as encomendas entregues.
    ◦ Validações:
        [ ] Mostra data de recebimento, data de retirada e quem retirou
        [ ] Cada perfil vê somente o que lhe cabe
[ ] T32 (baixa prioridade): Aviso "vou retirar"
    ◦ Entregáveis: botão no painel do morador que sinaliza à portaria que a retirada está a caminho (RF18).
    ◦ Validações:
        [ ] A portaria vê a sinalização na lista de pendentes
        [ ] A sinalização some quando a entrega é registrada
Fase 5: Refino e fechamento (T33 a T37)
[ ] T33: Revisão de erros e estados de tela
    ◦ Entregáveis: revisão de todas as telas para estados de carregando, vazio e erro; mensagens padronizadas pelo catálogo de erros.
    ◦ Validações:
        [ ] Nenhuma tela quebra ou fica em branco ao forçar erro
        [ ] Todos os AppError têm mensagem amigável
        [ ] Não restam console.log soltos fora do logger
[ ] T34: Responsividade e acessibilidade
    ◦ Entregáveis: ajustes para celular e tablet na portaria, contraste conferido (seção 9.4), foco visível e rótulos nos campos.
    ◦ Validações:
        [ ] Todo o fluxo da portaria funciona no celular
        [ ] O contraste dos textos foi conferido com um verificador
        [ ] Dá para usar o login e a lista por teclado
[ ] T35: Testes finais e roteiro de ponta a ponta
    ◦ Entregáveis: testes unitários complementares e um roteiro manual escrito, simulando um lote de 20 pacotes do início ao fim.
    ◦ Validações:
        [ ] Todos os testes passam
        [ ] Você executa o roteiro completo sem erro bloqueante
[ ] T36: Calibração com etiquetas reais
    ◦ Entregáveis: ajuste dos limiares de confiança e das regras de parsing com etiquetas reais, e relatório curto de acertos e erros.
    ◦ Validações:
        [ ] Você testou com etiquetas de diferentes transportadoras (na IA gratuita, só etiquetas próprias ou com os dados pessoais cobertos)
        [ ] A taxa de associação correta foi registrada e você a considera aceitável
[ ] T37: Fechamento do MVP
    ◦ Entregáveis: README (como rodar, usuários de teste, limitação da memória de sessão) e checklist dos 10 critérios de aceite da seção 13.
    ◦ Validações:
        [ ] Os 10 critérios de aceite foram conferidos e aprovados por você
        [ ] Um projeto novo sobe seguindo só o README