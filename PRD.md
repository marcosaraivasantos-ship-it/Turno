# Turno | Requisitos do produto e plano de validação

## Problema e proposta

Quem procura trabalho pontual precisa de saber se consegue chegar ao local, quanto vai receber e quando. Quem organiza um evento precisa de preencher vagas e acompanhar confirmações. A Turno reúne estas decisões num anúncio e numa lista de candidaturas.

O caso inicial é o reforço de catering em dias de jogo. A região do Porto serve de cenário fictício. A procura e a disposição para pagar continuam por validar.

## Percurso mínimo e critérios de aceitação

| Etapa | Resultado verificável |
| --- | --- |
| Publicar | A empresa define local, horário, vagas, tarifa e prazo. Após confirmação, as condições essenciais ficam protegidas. |
| Escolher | Antes de se candidatar, o trabalhador vê horário, total bruto estimado e data limite. Das 22h às 02h a 10 €/h são 40 €. Com prazo de sete dias e início a 1 de maio, a data limite é 9 de maio. |
| Localizar | Só pedir GPS após ação explícita. Sem permissão, manter a pesquisa por cidade. Com permissão, mostrar distância em linha reta e excluir locais sem coordenadas do filtro por raio. |
| Candidatar | Dois toques geram uma só candidatura ativa. Retirar e voltar a candidatar perde a posição anterior. A ordem é visível e a empresa decide. |
| Confirmar | A aceitação ocupa uma vaga e atualiza o calendário do trabalhador. A última vaga impede outra aceitação. |
| Concluir | Só permitir conclusão após o fim do turno. Distinguir rendimentos por pagar e pagos. O registo é simulado. |
| Recuperar | Preservar dados entre sessões quando o navegador permite. Avisar se a gravação falhar e proteger o conteúdo que não foi possível ler. |

## Próxima validação proposta

1. Pedir a trabalhadores e organizadores que descrevam o último turno pontual, como combinaram a presença e como resolveram faltas ou atrasos de pagamento. Comparar com avaliações públicas de alternativas e registar fontes e datas.
2. Observar cada perfil a completar o percurso sem ajuda com dados fictícios. Registar dificuldade, desistência e compreensão da remuneração e do prazo, sem recolher coordenadas. Confirmar se a ordem de inscrição é suficiente ou se existe procura por preferência para antigos colaboradores.
3. Rever resultados antes de escolher regras de cancelamento, modelo de receita ou aplicação nativa. Um piloto entre pessoas diferentes exige contas separadas, permissões por perfil e estado partilhado com controlo simultâneo de vagas.

## Revisão antes de um piloto

- Verificar em dispositivo real o teclado, alvos de toque, contraste, texto ampliado e preferências de cor. A folha de estilos inclui texto de 0,66 rem. Rever a legibilidade no contexto de cada ecrã.
- O CSS importa Google Fonts. Avaliar alojamento local das fontes e documentar os pedidos externos antes de publicar uma política de privacidade. Não incluir GPS do trabalhador em registos ou métricas.
- Rever acesso, retenção, eliminação de dados e obrigações laborais e fiscais com apoio adequado. Validar condições de pagamento antes de qualquer movimentação de dinheiro.
- Se houver API, medir latência e volume, comprimir respostas e agrupar operações quando útil. Confirmar vagas no servidor antes de apresentar uma contratação como definitiva.
- A demonstração dispensa subscrições, gravação de sessões, campanhas e lojas móveis. Qualquer integração futura exige uma finalidade e avaliação de custos e privacidade.
