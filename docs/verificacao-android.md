# Verificação no Android

Roteiro para conferir o Maré num aparelho Android. Os resultados do emulador estão no fim do documento. Ainda falta conferir em um celular físico.

## Preparar

1. No celular: ativar "Opções do desenvolvedor" e "Depuração USB". Conectar o cabo e aceitar a chave RSA.
2. No computador: `D:/android/sdk/platform-tools/adb.exe devices` deve listar o aparelho.
3. Gerar o APK de teste: `npm run apk:teste`. Sai em `dist/mare-<versão>-teste.apk`, assinado com a chave de debug do modelo do Expo. Para um emulador x86_64, definir `MARE_ABIS=x86_64` antes de executar o comando (`$env:MARE_ABIS='x86_64'` no PowerShell). O arquivo será `dist/mare-<versão>-teste-x86_64.apk`.
4. Instalar: `adb install -r dist/mare-*-teste.apk` (rodar no Git Bash, ou trocar o `*` pelo nome do arquivo gerado).

## Conferências no aparelho

- [ ] **Abre sem travar.** O app abre na tela Início, com fundo azul escuro, sem tela branca nem erro.
- [ ] **Criar 2 hábitos.** Um "parar" (ex.: tabaco) e um "reduzir" (ex.: álcool, limite por dia com unidade).
- [ ] **Responder relatos.** No relato do dia, responder os dois hábitos (um como livre, outro com quantidade) e salvar. Voltar a um dia anterior e responder também.
- [ ] **Persistência.** Fechar o app à força (Configurações, Apps, Maré, Forçar parada) e reabrir. Hábitos, relatos, sequência e calendário continuam iguais.
- [ ] **Deslizador no toque.** Na tela de relato, de um hábito "reduzir": tocar na trilha e arrastar o dedo. O valor acompanha o dedo, não pula, e a página não rola junto enquanto arrasta. (Pendência da Task 8.)
- [ ] **Reduzir movimento.** Configurações do Android, Acessibilidade, "Remover animações" (em alguns aparelhos "Reduzir movimento"). Voltar ao app: as ondas do anel de água do Início ficam paradas. Desligar a opção: as ondas voltam.
- [ ] **Trio.** No Início e em Marcos, o texto dos três números (Trio) cabe sem cortar nem quebrar de forma feia. Repetir com fonte do sistema em "Grande" (Configurações, Tela, Tamanho da fonte).
- [ ] **Marcos, Diário e Mais.** As abas abrem; o calendário do Diário mostra os dias respondidos; "Mais" lista os hábitos.
- [ ] **Texto.** Nenhuma tela mostra "fracasso", "limpo", "sujo" ou "recaída"; o deslize aparece com contorno areia, nunca vermelho.
- [ ] **Voltar do Android.** O botão/gesto de voltar sai das telas internas sem fechar o app por engano.

## Conferir backup e permissões

Com a IA desligada, os registros permanecem locais, salvo os arquivos que a pessoa escolher compartilhar. O `app.json` define `android.allowBackup: false` e bloqueia permissões desnecessárias, incluindo `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `CAMERA` e `RECORD_AUDIO`.

No APK instalado, conferir o manifesto final já mesclado (`aapt2` ou `apkanalyzer` do SDK):

```
D:/android/sdk/build-tools/<versão>/aapt2 dump permissions dist/mare-*-teste.apk
D:/android/sdk/build-tools/<versão>/aapt2 dump xmltree --file AndroidManifest.xml dist/mare-*-teste.apk | grep -i allowBackup
```

- [ ] **Backup desligado:** `allowBackup` aparece como `false` (ou `0x0`).
- [ ] **Permissões:** conferir a lista de `android.blockedPermissions` no `app.json`. O APK usa permissões de Internet, rede, vibração, biometria, notificações, inicialização e manutenção temporária do dispositivo ativo, além da permissão interna do próprio pacote.
- [ ] No celular, a permissão de notificações só deve ser solicitada no fluxo de lembretes. Conferir a possibilidade de usar o app sem concedê-la.

## Conferir a criptografia do banco

O banco fica em `files/SQLite/mare.db` dentro da pasta privada do app (valor de `defaultDatabaseDirectory` do expo-sqlite no Android: `<filesDir>/SQLite`). O caminho `databases/mare.db` do plano **não** é o do expo-sqlite.

O `adb run-as` só funciona em app **depurável**. O APK de teste é de release e **não** é depurável (`run-as: package not debuggable`). Duas formas de conferir:

**A. Build de desenvolvimento (recomendado).** Com o celular conectado: `npm run android`. Os comandos abaixo com `grep`, `od` e `head` rodam no Git Bash (ou WSL), não no PowerShell. Esse build é depurável. Depois de criar os hábitos:

```
adb shell run-as com.mare.app head -c 64 files/SQLite/mare.db | od -c | head
adb shell run-as com.mare.app grep -c "SQLite format 3" files/SQLite/mare.db
```

**B. Emulador ou aparelho com root.** `adb root`, depois `adb shell head -c 64 /data/data/com.mare.app/files/SQLite/mare.db | od -c | head`.

Resultado esperado:

- [ ] A saída **não** contém o texto `SQLite format 3` (um banco comum começa com ele; um cifrado parece aleatório).
- [ ] Nenhum nome de hábito aparece: `adb shell run-as com.mare.app grep -c "<nome do hábito>" files/SQLite/mare.db` retorna `0`.
- [ ] Os arquivos `mare.db-wal` e `mare.db-shm`, se existirem, também não mostram nomes de hábitos.
- [ ] A chave não está no banco: ela fica no Keystore via `expo-secure-store` (entrada `mare.db.key`).

Se aparecer `SQLite format 3` ou um nome de hábito, **o banco não está cifrado**: parar e avisar, não distribuir o APK.

## Comandos

```
npm test
npm run lint
npm run typecheck
```

## Resultado

### Emulador Android, 19/12/2026

Android 15 (API 35), x86_64, com dados sintéticos. Primeiro APK em `4cc6a9c`, atualizado em seguida para o APK em `492769f` (20,2 MB).

| Conferência | Resultado |
| --- | --- |
| Cadastro de dois hábitos, um para parar e outro para reduzir | OK |
| Relatos independentes e passagem pela Onda | OK |
| Fechar, reabrir e atualizar o APK | Preservou ambos os relatos, hábitos e a onda |
| Diário com resumo mensal e Minhas ondas | OK, incluindo contagem e estado do relato |
| Lembretes com os dois hábitos respondidos | 13 avisos de relato futuros, sem aviso para o dia completo |
| Alterar o lembrete de bom dia | 14 novos avisos, preservando os 13 avisos de relato, a reflexão e o marco |
| Apagar tudo com as duas confirmações | Voltou ao início e cancelou todos os 29 avisos, inclusive após fechar e reabrir |
| Banco privado | 12.288 bytes, sem cabeçalho SQLite comum ou marcador sintético legível |
| Manifesto final | Backup automático desabilitado e ausência das permissões bloqueadas de câmera, microfone e armazenamento |

Depois, novo APK x86_64 (código até `d1c348f`, também 20,2 MB):

| Conferência | Resultado |
| --- | --- |
| Biblioteca: localizar um artigo | A busca por `alcool` retornou 5 textos e abriu o artigo sobre álcool, inclusive com o teclado aberto |
| Toque na escala de vontade | Alterou e salvou valores de 6 e 1 |
| Exportar backup | Criou arquivo de 1.124 bytes em formato 1, AES-256-GCM, sem o apelido do hábito em texto legível |
| Importar pelo seletor de arquivos | Rejeitou senha incorreta e, com a senha correta, mostrou resumo com 1 hábito e 1 relato |
| Restaurar e fechar o app | Recuperou o valor de vontade 6 do backup, que substituiu o valor 1 gravado depois da exportação |

A exclusão de uma cópia temporária cujo arquivo excede o limite foi acrescentada depois desse APK e coberta por teste automatizado em `eba2431`. Permanecem pendentes a restauração de backups com fotos e, em um celular físico, os gestos de arrastar, as fontes ampliadas, a biometria, a redução de movimento e a entrega de lembretes no horário real.
