PRD de Programação — Sistema de Recebimento e Entrega de Encomendas (MVP)
Stack: React + TypeScript + Tailwind CSS Fase: MVP (sem banco de dados, estado apenas em memória) Status: Planejamento. Nenhum código deve ser escrito antes da aprovação deste documento.
1. Visão geral
1.1 Problema
Com o aumento das compras online, as portarias de prédios recebem dezenas de encomendas por dia. O controle costuma ser feito em caderno ou planilha, o que gera lentidão no cadastro, erros de destinatário, moradores que não sabem que a encomenda chegou e falta de rastreio de quem retirou o quê.
1.2 Solução
Um sistema web em que a portaria fotografa a etiqueta e o pacote, o sistema lê a etiqueta automaticamente (OCR), identifica o morador, cadastra a encomenda como pendente e notifica o morador. Quando o morador retira, a portaria confirma e a encomenda passa para entregue.
1.3 Objetivos do MVP
• Validar o fluxo completo: receber → identificar → notificar → retirar → confirmar.
• Validar a qualidade do OCR em etiquetas reais.
• Suportar o recebimento em lote (5 a 20 pacotes de um mesmo entregador) sem travar a operação da portaria.
1.4 Fora do escopo do MVP
• Banco de dados e persistência (tudo em memória).
• Notificações push reais (serão simuladas, veja seção 8).
• Cadastro dinâmico de moradores, prédios e usuários (usaremos dados fixos de teste).
• Múltiplos prédios (multi-tenant), relatórios, integração com transportadoras.
2. Perfis de usuário
Perfil
Descrição
Principais ações
Porteiro
Opera a portaria, recebe e entrega pacotes
Fotografar etiquetas, revisar leituras, confirmar lote, registrar retirada
Morador
Recebe encomendas
Ver notificações, ver encomendas pendentes e histórico, informar que vai retirar
Usuários padrão de teste (fixos no código, em um arquivo de seed)
• Porteiro: portaria@teste.com / senha de teste.
• Morador: morador@teste.com / senha de teste (vinculado a um apartamento).
• Lista de moradores fictícios (8 a 10) com nome, bloco e apartamento, usada como base para o match do OCR.
O formato de autenticação será substituído em fase posterior; por isso o login deve ficar isolado em um service (authService), de modo que trocar o mock por uma API real não afete os componentes.
3. Fluxos principais
3.1 Login
1.  Tela inicial com seleção do perfil (Portaria / Morador) e formulário de e-mail e senha.
2.  Validação contra os usuários de teste.
3.  Redirecionamento para o painel correspondente ao perfil.
4.  Rotas protegidas por perfil; acesso indevido redireciona ao login.
3.2 Recebimento de encomendas em lote (fluxo central)
O porteiro não deve esperar a leitura de um pacote para fotografar o próximo. A captura e o processamento são desacoplados por uma fila.
1.  O porteiro inicia uma sessão de recebimento (um lote).
2.  Para cada pacote, o porteiro tira duas fotos: foto da etiqueta e foto do pacote.
3.  Ao concluir as duas fotos, o item entra imediatamente em uma fila de processamento com status na_fila e a tela já fica pronta para o próximo pacote.
4.  Em segundo plano, a fila processa os itens com concorrência limitada (sugestão: 3 simultâneos). Para cada item, o callback de conclusão atualiza o estado do item.
5.  A tela mostra, em tempo real, o progresso: lendo…, lido, precisa de revisão, erro.
6.  Quando o porteiro encerra a captura, o sistema exibe a tela de resumo do lote:
    ◦ Quantidade total de pacotes lidos.
    ◦ Lista agrupada por morador (nome, apartamento, quantidade de pacotes, miniatura das fotos).
    ◦ Itens com problema destacados (sem correspondência, baixa confiança, erro de leitura).
7.  O porteiro corrige manualmente os itens com problema (seleciona o morador em uma lista com busca).
8.  Ao confirmar o lote, o sistema cria as encomendas com status pendente e dispara as notificações aos moradores.
Regras importantes
• Nenhuma notificação é enviada antes da confirmação do lote.
• Um item com leitura falha nunca bloqueia os demais.
• Deve ser possível remover um item do lote ou refotografá-lo antes da confirmação.
• Se o morador tiver vários pacotes no mesmo lote, ele recebe uma única notificação agrupada (ex.: "Você tem 3 encomendas na portaria").
3.3 Notificação ao morador
• Após a confirmação do lote, cada morador afetado recebe uma notificação.
• No MVP, a notificação é simulada (seção 8).
3.4 Retirada e entrega
1.  O morador vai à portaria (ou sinaliza no app que irá retirar).
2.  O porteiro abre a lista de pendentes, localiza o morador, seleciona as encomendas e clica em Registrar entrega.
3.  O status muda de pendente para entregue, com data e hora da retirada e quem retirou (campo opcional de texto).
4.  O morador vê a encomenda no histórico e, se desejado, recebe uma notificação de confirmação.
4. Leitura de etiquetas (OCR)
4.1 Opções avaliadas
Critério
Tesseract.js
IA com visão (Vercel AI SDK)
Custo
Gratuito
Tem camada gratuita com limites de uso; acima dela, paga por chamada
Roda onde
No navegador (offline)
Requer chamada a um servidor/API
Qualidade em etiquetas ruins, inclinadas ou com ruído
Média, sensível à foto
Alta
Extração estruturada (nome, endereço, apto)
Precisa de parsing manual
Pode retornar JSON direto com schema
Velocidade
Depende do dispositivo
Depende da rede e do modelo
Chave de API
Não precisa
Precisa, e não pode ficar exposta no front-end
4.2 Decisão arquitetural: interface única de OCR
Criar uma abstração LabelReader com um contrato único. Os componentes e a fila dependem só do contrato, nunca da biblioteca. Assim é possível começar com uma opção e trocar ou combinar depois.
• Estratégia A (padrão sugerido para o MVP): Tesseract.js no navegador, seguido de parsing por regras e match difuso com a lista de moradores.
• Estratégia B: Vercel AI SDK com modelo de visão e saída estruturada por schema (nome do destinatário, endereço, bloco, apartamento, transportadora, código de rastreio).
• Estratégia C (recomendada para validar): Tesseract primeiro; se a confiança for baixa, usar a IA como fallback.
4.2.1 IA gratuita no MVP: Gemini via Vercel AI SDK
A leitura por IA pode entrar no MVP sem custo. A API do Gemini (Google) tem camada gratuita com entrada de imagem, e o Vercel AI SDK tem integração com ela (pacote @ai-sdk/google). Os dados abaixo foram conferidos na documentação do Gemini API (página de preços atualizada em 2 de junho de 2026 e página de limites em 26 de outubro de 2026).
• Modelos com camada gratuita: a página de preços lista como gratuitos, para entrada e saída, o Gemini 3.5 Flash, o 3.1 Flash-Lite, o 2.5 Flash e o 2.5 Flash-Lite. Para o MVP, os modelos "Flash-Lite" são os mais indicados por serem rápidos e baratos para leitura de texto em imagem.
• Sem cadastro de cobrança: a camada gratuita exige apenas um projeto ativo no Google AI Studio e uma chave de API.
• Limites de uso: o Google limita requisições por minuto e por dia, e os valores exatos de cada modelo só aparecem no painel do AI Studio. Eles mudam e não são garantidos. Antes de dimensionar o lote de 20 pacotes, confira o limite do modelo escolhido; a fila da T19 deve ter concorrência configurável e nova tentativa espaçada quando a API responder com erro de limite (429).
• Privacidade (ponto crítico): na camada gratuita, o Google informa que o conteúdo enviado pode ser usado para melhorar os produtos dele; na camada paga, não. Como a etiqueta traz nome e endereço de moradores (dados pessoais, LGPD), a camada gratuita serve para o MVP somente com etiquetas de teste, próprias ou com os dados pessoais cobertos. Antes de usar em um prédio de verdade, migrar para a camada paga (ou outra opção que não use os dados).
• Modelos mudam rápido: o Gemini 2.0 Flash foi desligado em 1º de junho de 2026. Por isso, o nome do modelo fica em uma variável de configuração, nunca fixo no código, e a T21 começa conferindo a lista atual de modelos.
• A chave continua protegida: ser gratuita não muda a regra da seção 4.3. A chave fica no endpoint intermediário, nunca no navegador.
Recomendação: usar a estratégia C. O Tesseract lê primeiro, sem limite de uso, e o Gemini gratuito entra só quando a confiança for baixa. Isso poupa a cota gratuita e mantém a qualidade. Se o Tesseract render mal nas suas etiquetas, passar para a estratégia B (IA em todas as leituras).
4.3 Ponto de atenção: chave de API
Como o MVP é um app React puro, chamar um provedor de IA direto do navegador exporia a chave. Se a estratégia B ou C for escolhida, será necessário um endpoint intermediário mínimo (função serverless ou rota de API) que receba a imagem e devolva o JSON. Isso não é um banco de dados e não quebra a regra do MVP, mas precisa ser decidido antes do desenvolvimento. Esta é uma decisão em aberto (seção 14).
4.4 Pipeline de leitura de um item
1.  Pré-processamento da imagem: redimensionar (largura máxima de aproximadamente 1600 px), converter para escala de cinza, aumentar contraste. Comprimir a foto do pacote só para exibição (miniatura).
2.  OCR: extrair o texto bruto da etiqueta.
3.  Parsing: identificar candidatos a nome, bloco, apartamento e CEP.
4.  Match com moradores: comparação com normalização (sem acentos, caixa baixa, remoção de preposições) e similaridade difusa (ex.: distância de Levenshtein ou Fuse.js).
5.  Pontuação de confiança (0 a 1) e classificação:
    ◦ Alta confiança (≥ 0,85): associa automaticamente.
    ◦ Média (0,6 a 0,85): associa, mas marca como "precisa de revisão".
    ◦ Baixa (< 0,6): sem associação, exige escolha manual.
6.  Resultado: devolve o ScanResult via callback; a fila atualiza o item.
4.5 Casos de borda a tratar
• Etiqueta com nome de morador homônimo em apartamentos diferentes (usar bloco/apto para desempatar; se não houver, pedir revisão).
• Etiqueta com apelido, nome abreviado ou sem sobrenome.
• Foto desfocada, escura, cortada ou invertida.
• Etiqueta com texto de remetente confundindo o destinatário (priorizar bloco "Destinatário" / "Para").
• Falha de rede, timeout ou erro do motor de OCR (com retry limitado).
5. Estado em memória
5.1 Regras
• Nenhum banco de dados, nenhum localStorage obrigatório. Os dados vivem apenas durante a sessão; atualizar a página reinicia tudo (aceitável no MVP, mas deve estar visível na documentação para o time de testes).
• Estado global em um único store (sugestão: Zustand pela simplicidade; alternativa: Context + useReducer).
• O store deve ser dividido em fatias (slices): auth, residents, batch, packages, notifications.
• O store deve ser carregado com os dados de seed na inicialização.
5.2 Limitação importante a comunicar à equipe
Memória de sessão é por aba do navegador. Portaria e morador logados em abas ou aparelhos diferentes não compartilharão estado. Para o MVP, há duas opções:
1.  Demonstração na mesma aba: alternar de perfil (logout/login) para simular as duas pontas. É o mais simples.
2.  Sincronização entre abas do mesmo navegador: usar BroadcastChannel para replicar eventos (lote_confirmado, entrega_registrada). Continua sem banco, mas permite demonstrar portaria e morador lado a lado.
Recomendação: começar com a opção 1 e deixar o store preparado (ações como eventos) para adotar a opção 2 sem refatoração.
6. Modelo de dados (types)
Todos os tipos ficam em src/types/ e nenhum componente define tipos inline. Descrição conceitual (não é código final):
• UserRole: 'portaria' | 'morador'.
• User: id, nome, e-mail, perfil, e (se morador) residentId.
• Resident: id, nome completo, apelidos/variações opcionais, bloco ou torre, apartamento, telefone fictício.
• PackageStatus: 'pendente' | 'entregue'.
• Package: id, residentId, status, labelImage, packageImage, texto bruto do OCR, transportadora (opcional), código de rastreio (opcional), receivedAt, deliveredAt (opcional), deliveredTo (opcional), batchId.
• ScanItemStatus: 'na_fila' | 'lendo' | 'lido' | 'revisao' | 'erro'.
• ScanItem (item do lote, ainda não confirmado): id, imagens, status, ScanResult (opcional), residentId escolhido (opcional), mensagem de erro (opcional), número de tentativas.
• ScanResult: texto bruto, campos extraídos, residentId sugerido, confidence, candidatos alternativos.
• ReceiveBatch: id, lista de ScanItem, status (capturando | revisando | confirmado), createdAt.
• AppNotification: id, destinatário (residentId), tipo, mensagem, packageIds, createdAt, read.
• AppError: código padronizado (OCR_FAILED, NO_MATCH, INVALID_IMAGE, AUTH_INVALID, etc.), mensagem amigável, detalhe técnico, contexto.
7. Fila de processamento (callback)
Componente lógico: ScanQueue (classe ou hook, isolado da UI).
Responsabilidades
• Receber itens (enqueue) e processar com concorrência limitada.
• Para cada item, chamar o LabelReader e, ao terminar, acionar callbacks:
    ◦ onItemStart(itemId)
    ◦ onItemSuccess(itemId, result)
    ◦ onItemError(itemId, error)
    ◦ onQueueDrain() (quando todos terminarem)
• Permitir retry manual e automático (máximo de 2 tentativas) por item.
• Permitir cancelar um item.
• Não perder itens se um deles falhar.
Contrato com a UI
• A UI só chama enqueue e se inscreve nos callbacks por meio de um hook (useScanQueue).
• Os callbacks atualizam o store; os componentes apenas reagem ao estado.
8. Notificações (MVP)
• Simuladas: ao confirmar o lote, o sistema cria registros AppNotification no store, com agrupamento por morador.
• Exibição no painel do morador: lista de notificações com contador de não lidas.
• Opcional no MVP: Web Notifications API / toast quando o morador estiver logado na mesma sessão.
• Encapsular em notificationService, para depois trocar por push real (FCM / WhatsApp / SMS) sem alterar os componentes.
• Mensagens padronizadas (ex.: "Chegou 1 encomenda para você na portaria" / "Você tem N encomendas aguardando").
9. Telas e componentes
9.1 Mapa de rotas
Rota
Acesso
Descrição
/login
Público
Seleção de perfil e formulário
/portaria
Porteiro
Painel (resumo, atalhos)
/portaria/receber
Porteiro
Captura em lote e fila
/portaria/receber/resumo
Porteiro
Resumo e confirmação do lote
/portaria/pendentes
Porteiro
Pendentes e registro de entrega
/portaria/historico
Porteiro
Entregues
/morador
Morador
Minhas encomendas pendentes
/morador/notificacoes
Morador
Notificações
/morador/historico
Morador
Encomendas retiradas
9.2 Estrutura de pastas sugerida
src/
  app/                  # rotas, providers, layout raiz
  components/
    ui/                 # Button, Input, Badge, Modal, Toast, Spinner, EmptyState
    layout/             # Header, Sidebar, PageContainer
  features/
    auth/
      components/       # LoginForm, ProfileSelector, ProtectedRoute
      hooks/            # useAuth
      services/         # authService (mock)
    receiving/
      components/       # CameraCapture, ScanItemCard, ScanQueueList,
                        # BatchSummary, ResidentGroupList, ResidentPicker
      hooks/            # useScanQueue, useBatch, useCamera
      services/         # labelReader (interface), tesseractReader, aiReader
      lib/              # imagePreprocess, parseLabel, matchResident
    delivery/
      components/       # PendingList, DeliverModal
      hooks/            # useDelivery
    resident-area/
      components/       # MyPackagesList, NotificationList
      hooks/            # useMyPackages, useNotifications
    notifications/
      services/         # notificationService
  store/                # slices do estado global
  types/                # todos os types e enums
  data/                 # seed: usuários e moradores de teste
  utils/                # helpers puros (datas, strings, ids)
  errors/               # AppError, catálogo de códigos e mensagens
9.3 Componentes principais (responsabilidade única)
Componente
Responsabilidade
LoginForm
Formulário e validação; chama useAuth. Não conhece regras de perfil.
ProtectedRoute
Bloqueia rota por perfil.
CameraCapture
Acessar câmera (ou upload como fallback), devolver um arquivo/blob. Não sabe nada de OCR.
PackageCaptureStepper
Orquestra as duas fotos (etiqueta + pacote) de um item e emite o item pronto.
ScanQueueList
Lista os itens do lote com seus status em tempo real.
ScanItemCard
Mostra miniaturas, status, morador sugerido, ações (refazer, remover, corrigir).
ResidentPicker
Busca e seleção manual de morador (correção).
BatchSummary
Total de pacotes lidos, itens com problema, botão de confirmar.
ResidentGroupList
Lista agrupada por morador com contagem de pacotes.
PendingList
Pendentes com busca por nome/apto.
DeliverModal
Confirma a retirada (quem retirou, observação).
NotificationList
Notificações do morador.
StatusBadge
Representação visual dos status.
Regra: componentes de UI são "burros" (recebem props e emitem eventos). Regras de negócio ficam em hooks, services e lib/.
9.4 Identidade visual e paleta de cores (tema Homem-Aranha)
A interface usa a paleta do Homem-Aranha (vermelho, azul e neutros), registrada como tokens no tema do Tailwind. O Tailwind aceita qualquer cor hexadecimal em tema customizado (theme.extend.colors na v3 ou @theme na v4), então as cores saem exatas e viram classes como bg-spidey-red. A coluna de equivalentes nativos serve só como plano B, caso se prefira não customizar.
Camada 1: paleta (cores brutas)
Token
Hex padrão
Alternativo
Tailwind nativo mais próximo (aprox.)
spidey-red
#DF1F2D
#DE0606 (spidey-red-vivid)
red-600
spidey-red-dark
#B11313
#AC0202 (spidey-red-deep)
red-700
spidey-blue
#2B3784
#007FD7 (spidey-blue-bright)
blue-900
spidey-blue-light
#447BBE
—
blue-500
spidey-ink
#3F3F3F
#000000 (spidey-black)
gray-700
spidey-white
#FFFFFF
#E2E2E2 (spidey-mist)
white / gray-200
Os tons "padrão" são os usados no MVP; os alternativos ficam registrados no tema para testes e podem substituí-los em um único lugar.
Camada 2: tokens semânticos (o que os componentes realmente usam)
Os componentes nunca citam spidey-* direto. Eles usam nomes por função, que apontam para a paleta. Assim, trocar o tema depois não exige mexer nos componentes.
Token semântico
Aponta para
Onde aparece
primary
spidey-red
Botões principais (Confirmar lote, Registrar entrega)
primary-hover
spidey-red-dark
Hover, clique e botão pressionado
secondary
spidey-blue
Header, menu lateral, títulos de seção
accent
spidey-blue-light
Links, anel de foco, itens informativos
surface
spidey-white
Cards, modais, campos de formulário
background
spidey-mist
Fundo das páginas
text
spidey-ink
Texto padrão (títulos podem usar spidey-black)
Cores dos status
Status
Cor
Reforço além da cor
pendente
spidey-red
Ícone de relógio e texto "Pendente"
entregue
spidey-blue
Ícone de check e texto "Entregue"
na_fila
spidey-mist com texto spidey-ink
Ícone de fila
lendo
spidey-blue-light
Spinner animado
revisao
Borda spidey-red-dark
Ícone de alerta
erro
Fundo spidey-red-dark
Ícone de erro e mensagem
Contraste e acessibilidade (valores aproximados; validar com um verificador de contraste antes de fechar o tema)
• Texto branco sobre spidey-red fica em torno de 4,8:1 e sobre spidey-blue em torno de 10,6:1. Ambos passam no mínimo de 4,5:1.
• Texto branco sobre spidey-blue-light (#447BBE) e spidey-blue-bright (#007FD7) fica em torno de 4,3:1 e 4,2:1, abaixo de 4,5:1. Usar essas cores só em texto grande (a partir de 18 px), ícones e bordas.
• Nenhum status é indicado apenas pela cor: sempre há ícone ou texto junto.
Estilo visual sugerido
• Bordas arredondadas, sombras marcadas e botões grandes, no clima de quadrinhos e adequados ao uso com toque na portaria.
• Fonte de destaque opcional nos títulos (ex.: Bangers ou Anton, via Google Fonts) e fonte neutra (ex.: Inter) no restante.
• Padrão de teia em SVG próprio, com baixa opacidade, no fundo da tela de login e no header.
• Usar apenas a paleta e elementos gráficos próprios. Logos, personagens e imagens oficiais são marcas registradas e não devem entrar no sistema, principalmente se ele for comercializado.
Onde fica no código: um único arquivo de tema (tailwind.config.ts ou o CSS global com @theme) concentra paleta e tokens semânticos; os componentes de ui/ são os únicos que aplicam essas classes de forma repetida.
10. Requisitos funcionais
ID
Requisito
Prioridade
RF01
Login separado para portaria e morador com usuários de teste
Alta
RF02
Rotas protegidas por perfil
Alta
RF03
Captura de foto da etiqueta e foto do pacote por item
Alta
RF04
Fila de leitura assíncrona com concorrência limitada
Alta
RF05
Captura contínua sem esperar o OCR do item anterior
Alta
RF06
Exibição de status por item em tempo real
Alta
RF07
Associação automática ao morador por OCR + match difuso
Alta
RF08
Correção manual do morador associado
Alta
RF09
Tela de resumo do lote (quantidade e lista por morador)
Alta
RF10
Confirmação do lote cria encomendas pendente
Alta
RF11
Notificações enviadas somente após a confirmação
Alta
RF12
Notificação agrupada por morador
Média
RF13
Painel do morador com encomendas pendentes e histórico
Alta
RF14
Registro de entrega pela portaria (pendente → entregue)
Alta
RF15
Busca de pendentes por nome, bloco e apartamento
Média
RF16
Retry de leitura em itens com erro
Média
RF17
Remover ou refazer item antes da confirmação
Média
RF18
Sinalização do morador "vou retirar"
Baixa
11. Requisitos não funcionais
• Responsivo, com prioridade para celular e tablet na portaria (a câmera é o principal dispositivo de entrada).
• Desempenho: lote de 20 pacotes sem travar a interface; processamento em Web Worker quando usar Tesseract.js; imagens redimensionadas antes do OCR.
• Usabilidade: botões grandes, poucos toques por pacote, feedback visual claro de sucesso e erro.
• Acessibilidade básica: contraste adequado, rótulos nos campos, foco visível.
• Privacidade: as imagens ficam apenas em memória durante o MVP; ao confirmar, não há envio a terceiros exceto se a estratégia de IA for usada (e isso deve ser informado). Atenção à LGPD ao evoluir para persistência.
• Testabilidade: lógica de parsing, match e fila coberta por testes unitários (Vitest).
12. Padrões de código e tratamento de erros
12.1 Convenções
• TypeScript em modo strict, sem any; usar unknown + type guards quando necessário.
• Um componente por arquivo; arquivos pequenos e com responsabilidade única.
• Nomes em inglês no código (Package, Resident), textos de interface em português.
• Tailwind: extrair padrões repetidos em componentes (ui/) em vez de repetir longas listas de classes; usar clsx/tailwind-merge quando houver variantes.
• Barrel files (index.ts) por feature para exportação limpa.
• ESLint + Prettier configurados desde o início.
12.2 Comentários
Os comentários devem explicar o porquê, não o óbvio. Padrão sugerido:
• Cabeçalho em cada arquivo de service, hook e lib/ com: propósito, entradas, saídas e possíveis erros.
• Blocos marcados para facilitar a busca: // [ERRO] onde há tratamento de falha, // [REGRA] para regra de negócio, // [TODO-FASE2] para pontos que mudarão quando houver banco/API.
12.3 Tratamento de erros
• Classe/objeto AppError com code, message (amigável), details (técnico) e cause.
• Catálogo central de códigos e mensagens em errors/.
• Services e lib/ lançam AppError; hooks capturam e atualizam o estado; componentes exibem (toast ou mensagem inline).
• ErrorBoundary global para falhas de renderização.
• Erro em um item da fila nunca derruba o lote: é registrado no próprio item.
• Logs de desenvolvimento centralizados em um logger (fácil de desligar em produção).
13. Critérios de aceite do MVP
1.  O porteiro e o morador conseguem entrar com os usuários de teste e veem apenas o que é do seu perfil.
2.  O porteiro consegue fotografar 10 pacotes em sequência sem aguardar a leitura de cada um.
3.  Cada item mostra seu status de leitura em tempo real.
4.  Ao encerrar a captura, aparece o resumo com a quantidade total e a lista agrupada por morador.
5.  Itens sem correspondência ou com baixa confiança aparecem destacados e podem ser corrigidos manualmente.
6.  Nenhuma notificação é gerada antes da confirmação do lote.
7.  Após confirmar, o morador vê a notificação e a encomenda como pendente.
8.  O porteiro registra a retirada e a encomenda passa a entregue, aparecendo no histórico do morador.
9.  Uma falha de OCR em um pacote não impede a conclusão dos demais.
10.  O código está organizado conforme a estrutura da seção 9.2, com types separados e comentários nos pontos de erro e regra de negócio.
14. Decisões em aberto
#
Decisão
Opção sugerida
1
Estratégia de OCR (A, B ou C)
Começar com C: Tesseract + Gemini na camada gratuita como fallback (seção 4.2.1)
2
Como proteger a chave da IA, se usada
Endpoint serverless mínimo (ou Next.js com route handler)
3
Bundler/framework
Vite + React (SPA) se for só Tesseract; Next.js se a IA entrar no MVP
4
Roteamento
React Router
5
Store global
Zustand
6
Demonstração das duas pontas (portaria e morador)
Mesma aba com troca de perfil; evoluir para BroadcastChannel
7
Limite de concorrência da fila
3 itens simultâneos (ajustar após testes)
8
Limiares de confiança do match
0,85 / 0,6 (calibrar com etiquetas reais)
15. Roadmap sugerido
Fase 0 — Fundação: projeto, Tailwind, ESLint/Prettier, estrutura de pastas, tema de cores do Tailwind (seção 9.4), types, seed de dados, store.
Fase 1 — Autenticação e layouts: login mock, rotas protegidas, layouts da portaria e do morador.
Fase 2 — Núcleo de leitura: CameraCapture, LabelReader (primeira estratégia), parseLabel, matchResident, ScanQueue.
Fase 3 — Fluxo em lote: captura contínua, lista de itens com status, resumo do lote, correção manual, confirmação.
Fase 4 — Notificações e entrega: notificações simuladas, painel do morador, registro de retirada, histórico.
Fase 5 — Refino: tratamento de erros, estados vazios, responsividade, testes unitários, ajuste dos limiares com etiquetas reais.
Pós-MVP: banco de dados, autenticação real, cadastro de moradores e prédios, push real (FCM/WhatsApp), múltiplos prédios, relatórios e assinatura digital na retirada.
16. Riscos e mitigação
Risco
Impacto
Mitigação
OCR com baixa precisão em etiquetas reais
Alto
Fallback por IA, revisão manual obrigatória abaixo do limiar, pré-processamento da imagem
Perda de dados ao atualizar a página
Médio
Aviso na interface; aceitável no MVP; persistência na fase seguinte
Navegador do celular bloqueando acesso à câmera (exige HTTPS)
Médio
Usar HTTPS em testes; input type=file com capture como alternativa
Lote grande consumindo memória (muitas fotos)
Médio
Comprimir imagens, gerar miniaturas, liberar blobs após confirmação
Exposição da chave de API de IA
Alto
Nunca no front-end; endpoint intermediário
Dados pessoais em fotos de etiquetas (LGPD)
Médio
Na IA gratuita, usar só etiquetas de teste (o Google pode usar o conteúdo enviado); definir política e migrar para a camada paga antes de uso real
17. Próximo passo
Validar este PRD, fechar as decisões em aberto da seção 14 (principalmente OCR e chave de API) e só então iniciar a Fase 0.
18. Plano de execução por tarefas
O desenvolvimento segue 37 tarefas em ordem fixa. A IA executa uma por vez e só avança para a próxima depois que você marcar a tarefa com [x], com todas as validações aprovadas.
18.1 Regras do fluxo
1.  A IA só começa a tarefa N+1 quando a tarefa N estiver marcada [x] por você.
2.  Ao terminar uma tarefa, a IA entrega: resumo do que fez, lista de arquivos criados ou alterados e o passo a passo para testar.
3.  Você roda as validações da tarefa. Se alguma reprovar, volta para a IA com o motivo e a tarefa continua em [ ].
4.  Só você marca [x]. A IA nunca marca nem assume que a tarefa foi aprovada.
5.  A IA não adianta trabalho de tarefas futuras e não refatora tarefas já aprovadas sem pedir antes.
6.  Se surgir mudança de escopo ou uma decisão em aberto (seção 14), a IA para e pergunta antes de seguir.
18.2 Definição de pronto (vale para toda tarefa)
• tsc sem erros, em modo strict e sem any.
• ESLint e Prettier sem erros (a partir da T02).
• Types somente em src/types/, nunca dentro de componentes.
• Um componente por arquivo, pequeno; regra de negócio em hooks, services ou lib/.
• Comentários // [ERRO], // [REGRA] e // [TODO-FASE2] nos pontos indicados, e cabeçalho explicativo em services, hooks e lib/.
• Testes unitários da tarefa passando, quando a tarefa pedir testes.
• Cores somente por tokens do tema (a partir da T03).