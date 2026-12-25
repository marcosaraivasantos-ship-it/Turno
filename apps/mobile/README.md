# Turno para iOS e Android

Protótipo em React Native, TypeScript e Expo SDK 54. Usa Node 24 e npm. A partir de apps/mobile, executa estes comandos.

```sh
npm ci
npm run check
npm test
npm run server
```

O servidor escuta apenas em 127.0.0.1 na porta 8787. Imprime dois códigos aleatórios no terminal. Usa um código por perfil e mantém o terminal privado. Sem base de dados, ao reiniciar, os códigos, o turno de teste, o chat, os registos, as ofertas e a subscrição push são substituídos. Usa dados fictícios.

## Abrir a aplicação

Noutro terminal na mesma pasta, usa uma compilação de desenvolvimento com as ferramentas nativas da plataforma.

- No simulador iOS em macOS, executa `npx expo run:ios`.
- No emulador Android, usa `EXPO_PUBLIC_API_URL=http://10.0.2.2:8787 npx expo run:android` em modo de desenvolvimento. Num dispositivo Android por USB, podes usar `adb reverse tcp:8787 tcp:8787` e o endereço predefinido.
- Para dispositivos em máquinas distintas, configura um proxy HTTPS privado para o servidor local. Define EXPO_PUBLIC_API_URL no ficheiro .env.local com o endereço HTTPS sem barra final. Reinicia o Metro. Nunca coloques códigos ou chaves privadas nas variáveis públicas.
- Para retomar, usa `npm start`. Para verificar o empacotamento sem instalar no telemóvel, usa `npx expo export --platform all`.

## Teste com dois dispositivos

1. Entra com o código de empresa num dispositivo e o de trabalhador no outro. O turno de teste começa um minuto antes do arranque do servidor e termina quatro horas depois.
2. Em Turno, lê o QR da empresa com a câmara do trabalhador. Confirma que a entrada aparece nos dois ecrãs. Para sair, lê o novo código. Cada QR dura até 60 segundos. O limite de registo na demo é uma hora após o fim.
3. Antes da saída, testa a recusa de localização e a proximidade com uma localização simulada no Estádio do Dragão (41.1617, -8.5834). O cálculo é local. O servidor recebe uma declaração que pode ser falsificada. O QR também pode ser partilhado à distância.
4. Adiciona o turno ao calendário pessoal pelo editor do sistema. Testa também cancelar. A adição é manual e não sincroniza alterações posteriores.
5. Em Perfil, ativa a biometria e envia a aplicação para segundo plano. Verifica o bloqueio ao voltar. Usa uma compilação própria para Face ID. A preferência é do dispositivo. O código de acesso continua necessário no arranque.
6. No Chat, troca mensagens. A atualização ocorre a cada três segundos com a aplicação aberta. Em Ofertas, publica uma função, cidade e tarifa como empresa e confirma a receção pelo trabalhador.
7. Para push, associa um projeto EAS com projectId e configura as credenciais APNs ou FCM e a aplicação nativa correspondente. Testa num aparelho físico. O servidor usa o serviço Expo apenas após ativação. Testa ofertas dentro e fora dos filtros e desativa os alertas antes de sair de um dispositivo partilhado. Sair não cancela a subscrição. Reiniciar o servidor requer nova ativação.

## Limites

O servidor suporta um turno, um trabalhador, uma empresa e uma subscrição. Sem recuperação de contas, fila de entrega, verificação de recibos push ou isolamento entre várias empresas. Não expor à Internet. A app móvel ainda não migrou as candidaturas, o calendário de disponibilidade e os rendimentos da web.

## PostgreSQL no Supabase

O servidor aceita TURNO_DATABASE_URL como segredo do ambiente ou em .env.server (ignorado pelo Git). Nunca uses EXPO_PUBLIC_ para este valor. Usa o URL PostgreSQL do projeto de testes sem parâmetros SSL. O cliente exige TLS com certificado válido fora de localhost. Se necessário, define NODE_EXTRA_CA_CERTS com o certificado da autoridade do projeto.

Aplica uma vez a migração de supabase/migrations com npm run db:migrate ou pelo conector do Supabase. O esquema privado turno usa RLS sem acesso direto dos clientes. A demonstração usa a ligação do proprietário das tabelas no servidor. Antes de produção, restringe os privilégios do servidor e implementa contas e políticas por participante.

Com npm run server, o primeiro arranque cria um turno fictício e uma candidatura confirmada. O horário original, as presenças, mensagens e ofertas mantêm-se após reiniciar. O turno de demonstração pode expirar. Os códigos de acesso, QR e subscrição push continuam temporários. Sem URL, o servidor usa memória. Usa apenas uma instância do servidor.

Para testar a persistência, define TURNO_TEST_URL exclusivamente para uma base descartável vazia com a migração aplicada e executa npm test. O teste cria dados, reinicia o servidor e compara os resultados.

### Ligação HTTPS ao Supabase

Em ambientes sem acesso à porta PostgreSQL, a função turno-server está ativa no projeto Turno em Paris. A configuração deste ambiente está em .env.server, excluído do Git. A função usa o mesmo módulo de persistência do servidor local. A verificação JWT deve ficar ativa e o valor SERVER_DIGEST no artefacto de publicação deve ser substituído pelo SHA-256 hexadecimal de um segredo aleatório de 32 bytes codificado em hexadecimal. Nunca publiques o próprio segredo.

Depois da publicação, configura TURNO_API, TURNO_GATEWAY_JWT e TURNO_SERVER_TOKEN no ambiente privado do servidor ou em .env.server com acesso exclusivo do proprietário. O JWT da gateway é a chave anon legada e não autentica o servidor por si só. O segredo adicional é obrigatório. Para rodar o segredo, substitui o digest na função e atualiza o segredo do servidor. Não combines este modo com TURNO_DATABASE_URL. O servidor usa a configuração em cada arranque, sem depender de uma ligação de rede sempre aberta.

Para uma migração PostgreSQL local, exporta TURNO_DATABASE_URL diretamente no ambiente do processo de npm run db:migrate. A migração inicial já existe no projeto remoto da Turno.

## Contas individuais

O arranque da app abre as contas Supabase. Recompila a aplicação nativa depois de instalar as dependências para incluir SecureStore. A opção «Abrir demonstração por código» mantém o servidor experimental separado. As contas usam diretamente Auth e as tabelas public.turno_profiles, public.turno_jobs e public.turno_candidates. A chave publicável não concede acesso anónimo a essas tabelas.

No registo ou recuperação, copia a ligação original do e-mail sem a abrir e cola-a apenas no campo da Turno. A app verifica o domínio, o caminho e o tipo e troca o token diretamente com o Supabase. Também aceita o código numérico quando o modelo de e-mail o inclui. A entrega depende da configuração de e-mail do projeto. Antes do piloto, configurar SMTP e validar a entrega nos dois sistemas. O primeiro perfil confirmado não pode mudar de tipo. O dispositivo guarda apenas o token de renovação no SecureStore.

A função delete-own-account verifica a sessão com getUser em cada pedido e volta a autenticar o titular antes de usar a operação administrativa. O identificador vem da sessão. A verificação do gateway está desligada para esta função porque a função valida o token com o Auth. Contas com MFA não são eliminadas por este percurso.

### Verificação

- Em apps/mobile, executar npm run check e npm test. Os testes de interface simulam o Auth e os componentes nativos.
- Em ambiente de teste Supabase, executar supabase/tests/accounts.sql a partir da raiz no editor SQL. O teste usa quatro identidades sintéticas e termina com rollback.
- Em dois dispositivos com caixas de correio de teste, registar uma empresa e um trabalhador, confirmar os perfis, fechar e reabrir, publicar uma oferta e enviar uma candidatura. Testar recuperação, saída, recusa de palavra-passe errada e eliminação apenas em contas descartáveis.
