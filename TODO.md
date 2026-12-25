# Turno · Próximas tarefas da aplicação móvel

Segue a ordem abaixo e marca cada tarefa quando cumprires os critérios descritos. Consulta os [requisitos](PRD.md) e o [guia de testes](apps/mobile/README.md).

- [x] **1. Criar a base de dados permanente com Supabase.** Definir tabelas, migrações e políticas de acesso. Confirmar que turnos, candidaturas, presenças e mensagens persistem após reiniciar o servidor.
- [ ] **2. Implementar contas individuais de trabalhadores e empresas.** Testar registo, início de sessão, recuperação e eliminação de conta. Confirmar que cada perfil só acede aos dados autorizados.
  - Implementação e isolamento SQL verificados. Falta validar o ciclo completo com e-mails reais e dispositivos de teste.
- [ ] **3. Migrar os restantes ecrãs da versão web.** Verificar os percursos de pesquisa, publicação e gestão de turnos, candidaturas, disponibilidade, rendimentos e prazos de pagamento nos dois perfis.
- [ ] **4. Consolidar o design da aplicação móvel.** Uniformizar navegação, tipografia, botões e mensagens de erro. Verificar contraste, texto ampliado e utilização com o teclado aberto.
- [ ] **5. Testar em iPhone e Android.** Configurar as notificações push e testar em dispositivos físicos os alertas por preferência, QR de entrada e saída, GPS, calendário, biometria e chat. Registar resultados, incluindo permissões recusadas e falhas de ligação.
