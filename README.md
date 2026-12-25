# Turno — Plataforma de trabalho pontual

**Handoff para continuar no Codex**
Data: 25 de dezembro de 2026<br>
Versão exportada: 2, publicação concluída em 25/12/2026<br>
Commit de origem: `ad11aee18f120869d6787032b22817d4353c271a`<br>
Site existente (privado): https://turno-trabalho-pontual.frolickinglens2.chatgpt.site

## Visão do produto

A Turno pretende ligar trabalhadores a empresas que procuram reforços pontuais, por exemplo serviço de catering durante jogos de futebol em estádios, concertos, eventos corporativos, hotelaria, restauração e logística. Cada trabalhador escolhe os turnos a que se pode candidatar, sem compromisso de trabalhar todos os dias; as empresas publicam os turnos e selecionam os candidatos.

A aplicação deve ser simples, intuitiva e adequada a computador e telemóvel. A interface e a comunicação são em português de Portugal.

## Estado atual

A versão atual é uma demonstração funcional, constituída por HTML, CSS e JavaScript, sem dependências de compilação. O estado é mantido no navegador com localStorage (`turno-v1`); o mesmo navegador simula as duas áreas. Não existem contas reais, autenticação de trabalhadores e empresas, base de dados partilhada, pagamentos reais ou contratos eletrónicos.

### Trabalhador

- Explorar turnos por palavra-chave, categoria, cidade, data, tarifa, disponibilidade ou distância.
- Consultar data, horário, local e duração do turno, tarifa por hora, remuneração bruta total estimada, vagas, descrição e requisitos.
- Candidatar-se, consultar estado e posição de candidatura e retirar a candidatura ou cancelar presença.
- Ver turnos confirmados, histórico, calendário de disponibilidade, perfil e notificações de demonstração.
- Consultar rendimentos estimados, por pagar e pagos, incluindo prazo e data limite de pagamento.
- Pedir permissão de geolocalização explicitamente ao navegador, filtrar por 5, 10, 20, 30, 50 ou 100 km e ordenar pela distância.
- A posição do trabalhador fica apenas em memória durante a sessão, sem gravação em localStorage nem envio à empresa. Se o GPS for bloqueado, mantém-se a pesquisa por cidade.

### Empresa

- Publicar e editar turnos com categoria, cidade, local/morada, latitude e longitude, data, horas, número de vagas, tarifa por hora, prazo de pagamento e requisitos.
- Para obter as coordenadas do posto de trabalho, preencher manualmente ou usar o GPS quando estiver fisicamente nesse local.
- Consultar candidaturas por ordem de inscrição, com indicação de quem se candidatou primeiro. A empresa toma a decisão final de seleção; não há garantia de contratação automática.
- Aceitar e recusar candidatos, acompanhar calendário, registar conclusão do turno e registar pagamento (simulado).
- Consultar valores previstos e o prazo de pagamento por pessoa.
- Impedir alterações a condições essenciais de turnos com vagas confirmadas (data, local, horário, tarifa e prazo previamente definido).

### Decisões de implementação

- A distância é aproximada, em linha reta, calculada a partir das coordenadas (fórmula de Haversine). Não é a distância por estrada nem uma estimativa de tempo de viagem.
- Os postos de demonstração têm coordenadas exemplificativas, não verificadas. Os anúncios antigos sem coordenadas não são incluídos nos filtros por raio.
- Prazo de pagamento em dias corridos a contar do fim agendado do turno, com correção para turnos noturnos que terminem no dia seguinte. Por defeito, um anúncio novo sugere 7 dias; pode ser escolhido 0 (próprio dia), 7, 14, 30 ou outro valor.
- O prazo e a data limite prevista não são garantia de que o pagamento será processado. Nesta demonstração não há transferência de dinheiro.
- A prioridade é por ordem de candidatura, mas a empresa pode aceitar ou recusar. O trabalhador perde a posição se retirar a candidatura.
- A demo cria alguns turnos fictícios, dentro da região do Porto, com datas relativas ao dia em que é iniciada.

## Como executar localmente

1. Clona o repositório Turno. O ficheiro Turno-Codex.zip é a exportação original e pode ficar fechado.
2. Abre a pasta `Turno` como projeto local no Codex.
3. No terminal dessa pasta, inicia um servidor simples:

```bash
python3 -m http.server 8000 --directory dist
```

4. Abre http://localhost:8000 no navegador. Não são necessárias instalações npm.
5. O seletor de área ou o botão com ícone de empresa/trabalhador permite alternar entre a experiência de trabalhador e de empresa.
6. Verifica a sintaxe do JavaScript com:

```bash
node --check dist/app.js
```

O GPS usa a API de geolocalização do navegador e requer um contexto seguro (HTTPS ou localhost) e autorização do utilizador. A autorização real depende do dispositivo e do navegador; a lógica de sucesso/erro e de distância foi testada de forma simulada. A interface, o anúncio fictício, a candidatura e confirmação e o cálculo da data de pagamento foram verificados na pré-visualização do site.

## Estrutura

- `dist/index.html`: estrutura HTML.
- `dist/style.css`: estilos responsivos e identidade visual.
- `dist/app.js`: dados fictícios, estado local, funcionalidades dos dois perfis e lógica das interações.
- `.openai/hosting.json`: metadados para publicação no Site original, preservados para referência. Não contém credenciais.
- `AGENTS.md`: instruções de continuidade para o Codex.
- `CONVERSA.md`: transcrição das mensagens principais da conversa.

## Próximos passos possíveis (a discutir, não são decisões já aprovadas)

1. Consolidar requisitos, perfis, regras de cancelamento, eventual prioridade para quem já trabalhou com a empresa e modelo de negócio.
2. Projetar autenticação, contas separadas, autorização de acesso e base de dados backend; migrar os dados de demonstração de forma deliberada.
3. Tornar a publicação de anúncios com localização mais intuitiva (por exemplo, pesquisa de morada e um mapa). Considerar distâncias por percurso e tempo de viagem.
4. Adicionar mensagens/notificações reais, confirmação de presença, registo de horas e mecanismos transparentes de avaliação e resolução de conflitos.
5. Definir regras legais, fiscais, contratuais e de pagamento para o mercado escolhido, com validação jurídica antes de produção. Definir como e quando as empresas pagam, gestão de incumprimentos e eventual integração de pagamentos.
6. Testar segurança, acessibilidade, privacidade e comportamento em dispositivos móveis antes de abrir ao público.

Este pacote contém uma cópia local do código atual. Alterações que forem feitas no Codex não passam automaticamente para a versão do Site já publicada. Será necessário escolher onde continuar a alojar o produto e como publicar as próximas versões. Não foram exportados tokens, credenciais, dados locais do navegador nem dados de contas privadas.

## Desenvolvimento no Codex

Consulta [os requisitos e o plano de validação](PRD.md). Para testar falhas de armazenamento, executa `python3 tests/storage.py` com Playwright para Python e Chromium instalados. Estas dependências são exclusivas dos testes.

## Aplicação móvel

A primeira versão em React Native e Expo vive em [apps/mobile](apps/mobile/README.md). Inclui um servidor temporário para testar dois perfis. As instruções da demonstração web acima continuam válidas.

Consulta a [lista de tarefas da aplicação móvel](TODO.md).
