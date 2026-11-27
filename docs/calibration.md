# Relatório curto de calibração

## Configuração atual

- Associação segura de nome: confiança mínima de `0,85`.
- Associação média: confiança entre `0,60` e `0,85`.
- Associação baixa: abaixo de `0,60`.
- O bloco/torre correto soma `0,08`.
- O apartamento correto soma `0,12`.
- Homônimos só são associados automaticamente com localização inequívoca; caso contrário, ficam em revisão.

## Cobertura automatizada

Os testes existentes cobrem:

- nomes cadastrados;
- nomes ausentes do cadastro;
- homônimos em blocos/apartamentos diferentes;
- texto sem dados úteis;
- cinco ou mais formatos fictícios de etiqueta;
- falha do motor OCR sem derrubar a fila.

## Registro manual necessário

Para a aprovação completa da calibração com etiquetas reais, registrar nesta tabela uma amostra própria ou com dados pessoais cobertos:

| Transportadora | Etiquetas testadas | Associações corretas | Associações incorretas | Revisões | Taxa correta |
|---|---:|---:|---:|---:|---:|
| Própria/Não registrada | 0 | 0 | 0 | 0 | N/A |

Critério de aceitação: comparar o resultado real com o esperado e ajustar apenas os limiares ou regras que forem necessários. Não registrar dados pessoais ou imagens reais no repositório.
