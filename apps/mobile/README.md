# Turno para iOS e Android

Protótipo em React Native, TypeScript e Expo SDK 54. Usa Node 24 e npm. A partir de apps/mobile, executa estes comandos.

```sh
npm ci
npm run check
npm test
npm run server
```

O servidor escuta apenas em 127.0.0.1 na porta 8787. Imprime dois códigos aleatórios no terminal. Usa um código por perfil e mantém o terminal privado. Ao reiniciar, os códigos, o turno de teste, o chat, os registos, as ofertas e a subscrição push são substituídos. Usa dados fictícios.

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

O servidor suporta um turno, um trabalhador, uma empresa e uma subscrição. Sem base de dados permanente, recuperação de contas, fila de entrega, verificação de recibos push ou isolamento entre várias empresas. Não expor à Internet. A app móvel ainda não migrou as candidaturas, o calendário de disponibilidade e os rendimentos da web.
