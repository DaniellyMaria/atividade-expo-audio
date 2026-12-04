# Atividade: Recursos do Dispositivo com o Expo SDK (expo-audio)

Instituição: Instituto Federal Goiano - Campus Trindade

Curso: Técnico Integrado em Informática para Internet

Disciplina: Desenvolvimento de Aplicativos Móveis Avançado

Professor: Renato de Sousa Gomide

Aluna: Danielly Maria dos Santos Oliveira

Este é um aplicativo de uma tela que grava áudio pelo microfone do computador e depois reproduz a gravação. Ele roda no navegador com `npm run web`.

## Parte 1 - Pesquisa

### 1. Nome do módulo, documentação e instalação

| Item | Informação |
|---|---|
| Módulo | expo-audio |
| Documentação oficial | https://docs.expo.dev/versions/latest/sdk/audio/ |
| Página no npm | https://www.npmjs.com/package/expo-audio |
| Comando de instalação | `npx expo install expo-audio` |
| Versão usada neste projeto | expo-audio 58.0.12 (Expo SDK 58) |

O `npx expo install` é usado no lugar do `npm install` porque ele escolhe a versão do pacote que é compatível com o SDK do projeto.

### 2. Recurso do dispositivo e exemplos de uso

O expo-audio acessa o microfone do dispositivo, para gravar, e a saída de som, para tocar áudio. Ele substitui a parte de áudio do antigo expo-av.

Alguns aplicativos que usam esses recursos:

- WhatsApp e Telegram, para gravar e ouvir mensagens de voz.
- Duolingo, para gravar a pronúncia do aluno nos exercícios de fala.
- Spotify e aplicativos de podcast, para tocar áudio com play, pausa e controle de tempo.
- Gravadores de voz e aplicativos de anotações, como o Google Keep, para gravar lembretes falados.

### 3. Plataformas suportadas e limitações na Web

De acordo com a tabela de compatibilidade da documentação, o módulo funciona em Android, iOS, tvOS e Web.

Na Web, o Expo usa por baixo estas APIs do navegador (verifiquei nos arquivos `.web.js` do pacote):

| Função do expo-audio | API do navegador |
|---|---|
| Pedir permissão e abrir o microfone | `navigator.mediaDevices.getUserMedia()` |
| Consultar a permissão sem mostrar o pedido | `navigator.permissions.query()` |
| Gravar | `MediaRecorder` |
| Gerar o endereço do áudio gravado | `URL.createObjectURL()` |
| Tocar o som | Elemento de áudio do HTML (`new Audio()`) |
| Medir o volume | Web Audio API (`AudioContext`) |

O que não funciona ou funciona diferente no navegador:

- O microfone só funciona em contexto seguro (HTTPS ou localhost). Se abrir pelo IP da máquina, o navegador bloqueia.
- As opções de gravação na Web se limitam a `mimeType` e `bitsPerSecond`. Taxa de amostragem e número de canais só valem no Android e no iOS.
- O Chrome grava em formato WebM, e o arquivo pode vir sem a informação de duração.
- O formato do arquivo muda de um navegador para outro.
- O tamanho do arquivo é aproximado e normalmente só aparece quando a gravação termina.
- A gravação fica guardada só na memória do navegador e some quando a página é recarregada.
- A função `setAudioModeAsync()` não faz nada na Web.
- Algumas funções, como `requestNotificationPermissionsAsync()`, não existem na Web.
- O navegador não deixa tocar som sozinho. O áudio só toca depois de um clique do usuário.

### 4. Permissões necessárias

| Plataforma | Permissão |
|---|---|
| Web | Acesso ao microfone, pedido pelo próprio navegador |
| Android | `RECORD_AUDIO` |
| iOS | `NSMicrophoneUsageDescription` |

No Android e no iOS, essas permissões são adicionadas pelo plugin `expo-audio` no `app.json`. Para só tocar áudio, não precisa de permissão.

A permissão é pedida com estas funções:

- `requestRecordingPermissionsAsync()`: mostra o pedido de permissão do microfone.
- `getRecordingPermissionsAsync()`: só consulta se a permissão já foi dada, sem mostrar o pedido.

As duas retornam um objeto com `status` (`granted`, `denied` ou `undetermined`) e `granted` (verdadeiro ou falso).

Quando o usuário nega:

- A função retorna `status: 'denied'` e `granted: false`, sem dar erro.
- Na Web, ela também retorna negado quando não existe nenhum microfone conectado.
- Se o app tentar gravar mesmo assim, o `prepareToRecordAsync()` dá erro. Por isso o app confere a permissão antes de gravar.
- No Chrome, depois de negar, o pedido não aparece mais. É preciso liberar o microfone no cadeado ao lado do endereço.

### 5. Principais métodos e hooks

| Nome | Tipo | Parâmetros | Retorno | Descrição |
|---|---|---|---|---|
| `requestRecordingPermissionsAsync()` | Função | nenhum | Promise com a resposta da permissão | Pede acesso ao microfone. |
| `useAudioRecorder(opcoes)` | Hook | configurações da gravação (ex.: `RecordingPresets.HIGH_QUALITY`) | `AudioRecorder` | Cria o gravador. |
| `recorder.prepareToRecordAsync()` | Método | opções opcionais | Promise | Prepara o gravador e abre o microfone. Precisa ser chamado antes de gravar. |
| `recorder.record()` | Método | opções opcionais | nada | Começa a gravação. |
| `recorder.stop()` | Método | nenhum | Promise | Para a gravação e guarda o endereço do áudio em `recorder.uri`. |
| `useAudioRecorderState(recorder)` | Hook | o gravador | estado da gravação (`isRecording`, `durationMillis`) | Mostra o estado da gravação em tempo real. |
| `useAudioPlayer(fonte)` | Hook | arquivo, URL ou `null` | `AudioPlayer` | Cria o player de áudio. |
| `player.replace(fonte)` / `player.play()` | Métodos | a nova fonte (no `replace`) | nada | Troca o áudio do player e começa a tocar. |
| `useAudioPlayerStatus(player)` | Hook | o player | estado do player (`playing`, `currentTime`) | Mostra o estado da reprodução em tempo real. |

### Fontes

Documentação oficial do expo-audio: https://docs.expo.dev/versions/latest/sdk/audio/

Página do pacote no npm: https://www.npmjs.com/package/expo-audio

Código-fonte do pacote: https://github.com/expo/expo/tree/main/packages/expo-audio/src

MDN, getUserMedia: https://developer.mozilla.org/pt-BR/docs/Web/API/MediaDevices/getUserMedia

MDN, MediaRecorder: https://developer.mozilla.org/pt-BR/docs/Web/API/MediaStream_Recording_API

MDN, Permissions API: https://developer.mozilla.org/pt-BR/docs/Web/API/Permissions_API

MDN, HTMLAudioElement: https://developer.mozilla.org/pt-BR/docs/Web/API/HTMLAudioElement

MDN, Contextos seguros: https://developer.mozilla.org/pt-BR/docs/Web/Security/Secure_Contexts

## Parte 2 - Casos de teste

### CT01 - Gravar e reproduzir um áudio (cenário normal)

| Campo | Descrição |
|---|---|
| Identificador e título | CT01 - Gravar e reproduzir um áudio pelo microfone |
| Objetivo | Verificar se o aplicativo grava o som do microfone e reproduz a gravação. |
| Pré-condições | Aplicativo executando com `npm run web` no Google Chrome, em http://localhost:8081, com microfone conectado. |
| Passos | 1) Clicar em "1. Solicitar permissão" e escolher "Permitir". 2) Clicar em "2. Gravar". 3) Falar por alguns segundos. 4) Clicar em "3. Parar". 5) Clicar em "4. Reproduzir". |
| Dados de entrada | Fala no microfone: "Testando a gravação com Expo Audio." |
| Resultado esperado | A permissão aparece como "concedida", o tempo sobe durante a gravação e, ao reproduzir, a fala é ouvida e aparece "Reproduzindo: sim". |
| Resultado obtido | A permissão foi concedida e o tempo subiu durante a gravação. Ao parar, apareceu "Gravação concluída (6.6 s)" e "Última gravação" mostrou 6.6 s. Ao clicar em "Reproduzir", a fala foi ouvida e apareceu "Reproduzindo: sim". |
| Situação | Aprovado |

### CT02 - Gravar com a permissão do microfone negada (cenário de exceção)

| Campo | Descrição |
|---|---|
| Identificador e título | CT02 - Tentar gravar com a permissão do microfone negada |
| Objetivo | Verificar se o aplicativo mostra uma mensagem, sem travar, quando o microfone é negado. |
| Pré-condições | Aplicativo executando com `npm run web` no Google Chrome, em http://localhost:8081, com o microfone bloqueado no cadeado da barra de endereço e a página recarregada. |
| Passos | 1) Clicar em "2. Gravar". 2) Ver a mensagem exibida. |
| Dados de entrada | Nenhum (permissão bloqueada). |
| Resultado esperado | A gravação não começa, a permissão aparece como "negada" e uma mensagem vermelha explica como liberar o microfone. |
| Resultado obtido | A gravação não começou, a permissão apareceu como "negada" e a mensagem vermelha foi exibida. O aplicativo continuou funcionando. |
| Situação | Aprovado |

### CT03 - Reproduzir sem ter gravado (cenário de exceção)

| Campo | Descrição |
|---|---|
| Identificador e título | CT03 - Clicar em "Reproduzir" sem nenhuma gravação |
| Objetivo | Verificar se o aplicativo avisa quando não existe áudio para tocar. |
| Pré-condições | Aplicativo executando com `npm run web` no Google Chrome, recém-aberto, sem nenhuma gravação feita. |
| Passos | 1) Clicar em "4. Reproduzir". |
| Dados de entrada | Nenhuma gravação. |
| Resultado esperado | Aparece a mensagem "Nenhuma gravação disponível. Grave um áudio antes de reproduzir." e nada é tocado. |
| Resultado obtido | A mensagem apareceu em vermelho, nenhum som foi tocado e "Reproduzindo" continuou como "não". |
| Situação | Aprovado |

## Parte 3 - Aplicativo

### Como executar

É preciso ter o Node.js e o Google Chrome instalados. Depois é só rodar:

```bash
git clone <url-deste-repositorio>
cd atividade-expo-audio
npm install
npm run web
```

Depois abra http://localhost:8081 no Chrome. É importante usar localhost e não o IP da máquina, porque o navegador só libera o microfone em contexto seguro.

Se a permissão do microfone foi negada, para liberar de novo é só clicar no cadeado ao lado do endereço, mudar o Microfone para "Permitir" e recarregar a página.

### O que o aplicativo usa do expo-audio

| Recurso do expo-audio | Onde é usado |
|---|---|
| `requestRecordingPermissionsAsync()` | Botão "Solicitar permissão" e antes de cada gravação |
| `useAudioRecorder()` + `RecordingPresets.HIGH_QUALITY` | Cria o gravador |
| `prepareToRecordAsync()`, `record()`, `stop()`, `uri` | Botões "Gravar" e "Parar" |
| `useAudioRecorderState()` | Mostra se está gravando e o tempo da gravação |
| `useAudioPlayer()`, `replace()`, `play()` | Botão "Reproduzir" |
| `useAudioPlayerStatus()` | Mostra se está reproduzindo |

Os resultados aparecem na tela usando `useState`. A permissão é conferida pelo valor de `granted`, e as funções que podem dar erro ficam dentro de `try/catch`, mostrando uma mensagem na tela em vez de travar o aplicativo.

### Capturas de tela

CT01 - Gravando:

![CT01 gravando](docs/screenshots/ct01-gravando.png)

CT01 - Reproduzindo a gravação:

![CT01 reproduzindo](docs/screenshots/ct01-reproduzindo.png)

CT02 - Permissão negada:

![CT02 permissão negada](docs/screenshots/ct02-permissao-negada.png)

CT03 - Reproduzir sem gravação:

![CT03 sem gravação](docs/screenshots/ct03-sem-gravacao.png)
