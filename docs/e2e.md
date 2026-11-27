# Roteiro de ponta a ponta - lote de 20 pacotes

## Pré-condições

- Executar `npm install` e `npm run dev`.
- Abrir `http://localhost:5173/login`.
- Usar `portaria@teste.com`, senha `123456`.

## Roteiro

1. Entrar no perfil Portaria e abrir **Receber**.
2. Para 20 itens, fotografar a etiqueta e o pacote; confirmar **Enviar para a fila** em cada item.
3. Enquanto a leitura ocorre, conferir que os cards passam por `na_fila`, `lendo` e `lido/revisao/erro`.
4. Associar manualmente todos os itens em revisão ou erro.
5. Abrir **Ver resumo** e conferir total 20 e a soma dos grupos por morador.
6. Confirmar o lote.
7. Conferir que a fila fica limpa e que não há itens pendentes sem morador no resumo.
8. Sair e entrar como Morador em `morador@teste.com`, senha `123456`.
9. Conferir suas encomendas pendentes e notificações agrupadas.
10. Marcar a retirada como “vou retirar”.
11. Voltar ao perfil Portaria, abrir Pendentes e localizar o morador pela busca.
12. Registrar a entrega de uma ou várias encomendas e conferir que saem de Pendentes.
13. Abrir Histórico na Portaria e no perfil Morador; conferir recebimento, retirada e quem retirou.
14. Repetir com um item de OCR forçado em erro e confirmar que os demais seguem até a confirmação.

## Validação automática relacionada

- Testes unitários cobrem confirmação de 20 itens, lote incompleto, entrega em lote e notificações agrupadas.
