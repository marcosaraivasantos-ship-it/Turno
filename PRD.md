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

## Primeira versão móvel em React Native

O objetivo desta etapa é acompanhar um turno já confirmado entre uma empresa e um trabalhador. A demo web continua disponível durante a migração.

- Presença por QR. A empresa apresenta um código temporário e o trabalhador lê um código distinto para cada entrada e saída. Recusar códigos repetidos e saída antes da entrada.
- Proximidade opcional. Explicar o que a empresa recebe antes de pedir localização. Manter o QR disponível após recusa. Para a demo, testar 150 m incluindo a margem de erro e precisão até 50 m. Estes valores são propostas.
- Calendário. Abrir o editor do sistema com título, local e intervalo do turno. Permitir cancelar.
- Biometria. Oferecer bloqueio local opcional com a biometria do sistema ao entrar e regressar do segundo plano.
- Alertas. Permitir ativar, alterar e desligar avisos de novas ofertas. Experimentar cidade e tarifa mínima como filtros.
- Chat. O trabalhador e a empresa do turno podem ler e enviar mensagens. Validar também a recuperação da ligação.

Antes de produção, definir contas, associação de participantes por turno, retenção de dados, contestação de presenças e tratamento de falhas de entrega. O registo experimental não determina salários.

## Contas individuais na aplicação móvel

O registo usa e-mail e palavra-passe com confirmação do e-mail. No primeiro acesso, confirmar o nome apresentado e o perfil permanente de trabalhador ou empresa. A empresa vê as suas ofertas e os nomes de quem se candidatou por ordem de inscrição. O trabalhador vê as ofertas publicadas e as próprias candidaturas. Os nomes são declarados pelos titulares e não representam verificação de identidade ou da empresa.

Cada utilizador pode recuperar o acesso por e-mail, terminar sessão ou pedir a eliminação da própria conta com palavra-passe e confirmação explícita. A eliminação apaga o perfil e as candidaturas do trabalhador ou, no caso de uma empresa, as suas ofertas e respetivas candidaturas. Rever retenção legal antes de permitir contratos ou pagamentos reais.

A demonstração por código continua separada. A integração dos turnos completos, chat, notificações, biometria e presenças nas contas individuais faz parte da migração seguinte.
