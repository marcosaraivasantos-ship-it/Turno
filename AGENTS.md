# Orientações para continuar a Turno

Lê primeiro README.md e CONVERSA.md. Este é um projeto em evolução a partir de uma demonstração criada em ChatGPT Sites.

- O utilizador prefere português europeu e está a definir o produto de forma iterativa. Respeita a estrutura e identidade atuais e discute escolhas importantes, sem impor um novo design.
- Trabalha no código existente em dist/; não recries a aplicação do zero sem pedido explícito.
- Antes de editar, confirma o estado atual. Mantém as áreas de trabalhador e empresa funcionais, os fluxos de candidaturas, o calendário, a disponibilidade, os rendimentos, os filtros e os prazos.
- O estado local da demo utiliza a chave turno-v1. Se alterares o modelo de dados, considera migração sem perda de dados existentes. Não confundas dados fictícios com dados reais.
- A localização do trabalhador exige consentimento explícito e fica em memória; não a transmitas à empresa ou a terceiros sem consentimento específico.
- Os prazos são dias corridos após o fim do turno, incluindo turnos noturnos. Nenhum botão deve alegar transferência real de dinheiro sem integração verificada.
- Mantém claros os limites entre simulação e produção. Não publiques publicamente, exponhas dados, cries serviços pagos ou introduzas obrigações legais sem instruções.
- Antes de apresentar alterações, corre `node --check dist/app.js` (enquanto a arquitetura for estática) e testa os fluxos afetados. Verifica o layout responsivo e erros de permissões e rede.
- Não assumes que o projeto local continua sincronizado com o Site original. Define a estratégia de publicação com o utilizador antes de criar nova infraestrutura.

## Método de trabalho no Codex

- Consulta PRD.md e distingue requisitos acordados de hipóteses. Para funcionalidades novas, descreve o problema, os dois perfis afetados, o fluxo mínimo e os critérios de aceitação. Revê o plano antes de implementar. Para mudanças visuais relevantes, apresenta primeiro um esboço baseado na interface atual.
- Usa as integrações disponíveis para confirmar configurações reais. Quando não houver acesso, regista a incerteza. Não pressuponhas preços ou limites gratuitos.
- Testa no navegador os fluxos alterados em ecrã estreito e largo. Inclui, conforme aplicável, toque repetido, navegação por teclado, texto ampliado, permissões recusadas, estado vazio, persistência e recuperação de erros. Distingue simulação de teste em dispositivo real.
- Fecha a sessão com revisão das alterações, bugs, segurança e privacidade. Regista testes executados e riscos pendentes. Atualiza o PRD quando houver decisões de produto.

## Lista de verificação permanente do Codex

No início de cada tarefa, identifica as secções aplicáveis. Executa as verificações relevantes durante o trabalho e revê-as antes de terminar. Indica o que ficou por testar e porquê. As ferramentas e experiências sugeridas nos vídeos são opções. Confirma preços, limites, obrigações e resultados em fontes atuais antes de os usar numa decisão.

### 1. Validar o problema

- Parte de experiências concretas de trabalhadores e empresas. Consulta relatos públicos no Reddit e noutras redes quando fizeres pesquisa de mercado.
- Procura soluções com procura demonstrada. Compara avaliações, queixas recorrentes, estimativas de downloads e receitas em fontes como Sensor Tower. Usa casos do Starter Story para formular hipóteses. Regista fontes, datas e limitações.
- Aplica os três S. A proposta é simples de explicar? É apelativa para o público? Resolve uma dificuldade concreta? Define como observar se funcionou.

### 2. Definir o produto

- Antes de programar uma funcionalidade, explora alternativas no Codex. Confirma no PRD o público, objetivo, comportamento, regras, exceções, estados de erro, critérios de aceitação e o que fica de fora. Assinala dúvidas e hipóteses.

### 3. Desenhar antes de implementar

- Para novos ecrãs, prepara esboços para telemóvel e computador com a identidade existente. Consulta referências relevantes fornecidas pelo utilizador, Mobbin, Pinterest ou capturas da App Store quando disponíveis. Adapta padrões de interação conhecidos e respeita os direitos sobre os materiais.

### 4. Construir e testar o MVP

- Escolhe o percurso mínimo que permite validar a hipótese. Escreve um plano curto, revê dependências, riscos e testes e elimina trabalho dispensável.
- Mantém a base web atual. Se houver decisão de lançar aplicações nativas, avalia React Native com Expo para partilhar código entre iOS e Android.
- Usa conectores ou MCP disponíveis para verificar esquemas, permissões e configurações reais. Testa cliques, preenchimento, deslocamento e transições no navegador. Para versões móveis nativas, usa simuladores ou dispositivos disponíveis e identifica os ambientes efetivamente testados.

### 5. Infraestrutura, monetização e métricas

- Quando forem necessárias contas, avalia Supabase ou Firebase. Planeia criação e eliminação de conta, autenticação, autorização por perfil, isolamento de dados e concorrência nas últimas vagas.
- Se houver subscrições, avalia Superwall. Se houver métricas, define primeiro as perguntas sobre integração inicial, abandono, utilização e cancelamento. Avalia PostHog e painéis com o mínimo de dados. Só considera gravações de sessões após avaliar consentimento, ocultação de dados sensíveis e retenção.
- Para alojamento e páginas legais, avalia Vercel, domínio próprio e HTTPS. Confirma custos à escala prevista e a estratégia para o Site privado existente.

### 6. Preparar uma publicação autorizada

- Na web, verifica HTTPS, versão publicada, páginas legais e possibilidade de reversão. Para iOS, confirma requisitos de assinatura, Xcode e App Store Connect. Para Android, confirma assinatura e requisitos do Google Play Console. Verifica taxas atuais e declarações de privacidade antes da submissão.

### 7. Validar canais de crescimento

- Quando houver um pedido de marketing, compara alcance orgânico, Apple Search Ads para iOS e conteúdos de criadores. Define público, orçamento, métrica de conversão e critério de paragem. Mede também candidaturas e vagas preenchidas.
- Testa formatos originais de vídeos e carrosséis inspirados no nicho. Trata as sugestões de 100 conteúdos, seis contas e três carrosséis diários como hipóteses de escala. Avalia criadores no SideShift, Instagram, TikTok ou Reddit. Não publiques, contactes terceiros ou invistas sem autorização.

### 8. Rever os 15 pontos de qualidade da interface

1. Evita gradientes decorativos repetitivos e preserva a identidade da Turno.
2. Remove espaçamentos excessivos que escondam informação útil.
3. Confirma que o teclado virtual deixa visíveis o campo ativo e a ação seguinte.
4. Garante alvos de toque suficientemente grandes e separados.
5. Avalia cache para recursos reutilizáveis e invalidação para dados que mudam, sobretudo vagas.
6. Verifica legibilidade e contraste, incluindo legendas e valores.
7. Evita indicadores de carregamento desnecessários e mantém o conteúdo útil visível.
8. Usa ícones coerentes com nomes acessíveis e evita emojis como controlos.
9. Testa toques repetidos e impede duplicações de candidaturas, anúncios e pagamentos.
10. Dá ao utilizador uma ação útil no primeiro acesso e em listas vazias.
11. Amplia o texto e verifica cortes, sobreposições e deslocamento horizontal.
12. Testa preferências clara e escura do sistema e os temas disponíveis.
13. Mostra erros em português claro, com uma forma de recuperação e sem detalhes técnicos sensíveis.
14. Dá resposta visual imediata às ações e respeita a preferência por movimento reduzido.
15. Verifica que atualizações preservam preferências e dados existentes.

### 9. Rever desempenho quando houver rede ou backend

1. Mede tamanho e latência das respostas JSON e verifica a compressão.
2. Agrupa escritas independentes quando adequado e protege operações que exigem atomicidade.
3. Deteta pedidos redundantes, dependências lentas e chamadas sequenciais evitáveis.
4. Mostra progresso imediato e atualiza antecipadamente apenas ações reversíveis. Trata falhas e aguarda confirmação do servidor para vagas e pagamentos.
5. Reutiliza HTML estático ou cache quando possível, sem partilhar conteúdo privado entre utilizadores.

### 10. Rever privacidade e conformidade antes de lançar

1. Compara a política de privacidade com os dados realmente recolhidos, incluindo pedidos externos como Google Fonts.
2. Declara com exatidão qualquer uso de IA e os dados envolvidos.
3. Identifica fornecedores que recebem dados, incluindo análise de utilização e monitorização de erros.
4. Testa a eliminação de ficheiros e verifica a retenção de cópias face ao prometido.
5. Mantém armazenamento privado por defeito e verifica permissões entre contas.
6. Publica apenas testemunhos autênticos e autorizados.
7. Torna o cancelamento tão fácil como a adesão.
8. Explica preço, renovação e cobrança após o período experimental e envia os avisos aplicáveis.
9. Se existir um chatbot, prepara e testa respostas seguras a situações de crise e automutilação.

Valida as obrigações aplicáveis ao mercado com apoio jurídico, incluindo trabalho, fiscalidade e pagamentos. Não uses os valores de multas, receitas, conversões ou custos dos vídeos como factos verificados.

## Aplicação móvel

A migração para React Native com Expo e TypeScript foi aprovada. Desenvolve os fluxos móveis em apps/mobile e preserva dist/ como referência web. Consulta apps/mobile/README.md. Corre npm run check e npm test nessa pasta e verifica os pacotes de ambas as plataformas. Não uses códigos de teste como contas de produção.
