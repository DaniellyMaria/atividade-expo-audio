# Atividade: Recursos do Dispositivo com o Expo SDK — `expo-audio`

**Instituição:** Instituto Federal Goiano – Campus Trindade
**Curso:** Técnico Integrado em Informática para Internet
**Disciplina:** Desenvolvimento de Aplicativos Móveis Avançado
**Professor:** Renato de Sousa Gomide
**Aluna:** Danielly Maria dos Santos Oliveira

Aplicativo de uma tela que grava áudio pelo microfone do computador e reproduz a gravação, rodando no navegador com `npm run web`.

---

## Parte 1 – Pesquisa

### 1. Nome do módulo, documentação e instalação

| Item | Informação |
|---|---|
| Módulo | `expo-audio` |
| Documentação oficial | https://docs.expo.dev/versions/latest/sdk/audio/ |
| Página no npm | https://www.npmjs.com/package/expo-audio |
| Comando de instalação | `npx expo install expo-audio` |
| Versão usada neste projeto | `expo-audio ~58.0.12` (Expo SDK 58) |

O `npx expo install` escolhe a versão compatível com o SDK do projeto. Por isso ele é usado no lugar do `npm install`.

### 2. Recurso do dispositivo acessado e exemplos de uso

O `expo-audio` acessa o **microfone** (para gravar) e a **saída de som** do dispositivo (para tocar áudio). Ele substitui a parte de áudio do antigo `expo-av`.

Exemplos de aplicativos reais que usam esses recursos:

- **WhatsApp e Telegram:** gravação e reprodução de mensagens de voz.
- **Duolingo:** grava a pronúncia do aluno nos exercícios de fala.
- **Spotify e aplicativos de podcast:** reprodução de áudio, com controle de play, pausa e posição.
- **Gravadores de voz e apps de anotações (ex.: Google Keep):** gravar lembretes e notas faladas.

### 3. Plataformas suportadas e limitações na Web

Segundo a tabela *Platform Compatibility* da documentação, o módulo funciona em **Android, iOS, tvOS e Web**.

**Quais APIs do navegador o Expo usa por baixo (verificado no código do pacote, arquivos `*.web.js`):**

| Função do expo-audio | API do navegador |
|---|---|
| Pedir permissão e abrir o microfone | `navigator.mediaDevices.getUserMedia()` (Media Capture and Streams API) |
| Verificar a permissão sem mostrar pedido | `navigator.permissions.query({ name: 'microphone' })` (Permissions API) |
| Gravar | `MediaRecorder` (MediaStream Recording API) |
| Gerar o endereço da gravação | `URL.createObjectURL()` com um `Blob` |
| Tocar áudio | Elemento `HTMLAudioElement` (`new Audio()`) |
| Medir o volume (metering) | Web Audio API (`AudioContext` e `AnalyserNode`) |

**O que não funciona ou funciona de forma diferente no navegador:**

- O microfone só funciona em **contexto seguro** (HTTPS ou `localhost`). Pelo IP da máquina (ex.: `http://192.168.0.10:8081`) o navegador bloqueia.
- As opções de gravação na Web se limitam a `mimeType` e `bitsPerSecond`. Configurações como taxa de amostragem e número de canais dos presets valem só para Android e iOS.
- O Chrome grava em **WebM (Opus)**, e o arquivo pode vir sem a informação de duração. A documentação cita um problema aberto no Chromium sobre isso.
- O formato gerado muda de navegador para navegador, porque cada um implementa o `MediaRecorder` do seu jeito.
- O tamanho do arquivo (`fileSize`) é aproximado e normalmente só é atualizado quando a gravação para.
- A gravação fica na memória do navegador como um endereço `blob:`. Ela some quando a página é recarregada.
- `setAudioModeAsync()` não faz nada na Web. Ele só tem efeito em Android e iOS.
- Funções como `startFileRecordingAsync`, `stopFileRecordingAsync` e `requestNotificationPermissionsAsync` não existem na Web.
- Os navegadores bloqueiam som automático. O áudio só toca depois de uma interação do usuário, como um clique.

### 4. Permissões necessárias

| Plataforma | Permissão |
|---|---|
| Web | Acesso ao microfone, pedido pelo próprio navegador |
| Android | `RECORD_AUDIO` |
| iOS | `NSMicrophoneUsageDescription` (texto explicando o uso do microfone) |

No Android e no iOS, essas permissões são adicionadas pelo *config plugin* `expo-audio` no `app.json`. Para só **tocar** áudio, nenhuma permissão é necessária.

**Como são solicitadas:**

- `requestRecordingPermissionsAsync()` mostra o pedido de permissão. Na Web, ele chama `getUserMedia({ audio: true })` e fecha o microfone logo em seguida.
- `getRecordingPermissionsAsync()` só consulta a situação atual, sem mostrar pedido. Na Web, se a situação ainda for "perguntar", ele acaba chamando o pedido.

As duas funções retornam um objeto `PermissionResponse`: `{ status, granted, canAskAgain, expires }`. O `status` pode ser `'granted'`, `'denied'` ou `'undetermined'`.

**O que acontece quando o usuário nega:**

- Na Web, a função retorna `status: 'denied'` e `granted: false`. Ela não gera erro.
- A Web também retorna `denied` quando **não existe microfone** conectado, porque o `getUserMedia` falha.
- Se o app tentar gravar mesmo assim, `prepareToRecordAsync()` gera um erro. Por isso o app deve conferir `granted` antes de gravar.
- No Chrome, depois de negar, o pedido não aparece de novo. O usuário precisa liberar manualmente no ícone de cadeado ao lado do endereço.

### 5. Principais métodos, hooks e componentes

| Nome | Tipo | Parâmetros | Retorno | Descrição |
|---|---|---|---|---|
| `requestRecordingPermissionsAsync()` | Função | nenhum | `Promise<PermissionResponse>` | Pede acesso ao microfone. |
| `useAudioRecorder(options, statusListener?)` | Hook | `options`: configurações da gravação (ex.: `RecordingPresets.HIGH_QUALITY`); `statusListener`: função opcional chamada quando o estado muda | `AudioRecorder` | Cria um gravador ligado ao ciclo de vida do componente. |
| `recorder.prepareToRecordAsync()` | Método | opções opcionais | `Promise<void>` | Prepara o gravador. Na Web, abre o microfone e cria o `MediaRecorder`. Precisa ser chamado antes de `record()`. |
| `recorder.record()` | Método | opções opcionais (`forDuration`, `atTime`) | `void` | Começa a gravar. |
| `recorder.stop()` | Método | nenhum | `Promise<void>` | Para a gravação. O endereço do áudio fica em `recorder.uri`. |
| `useAudioRecorderState(recorder, interval?)` | Hook | o gravador e o intervalo de atualização em ms (padrão 500) | `RecorderState` (`isRecording`, `durationMillis`, `url`...) | Mostra o estado da gravação em tempo real. |
| `useAudioPlayer(source?, options?)` | Hook | `source`: arquivo, URL ou `null` | `AudioPlayer` | Cria um player que é liberado quando o componente sai da tela. |
| `player.replace(source)` / `player.play()` / `player.pause()` | Métodos | a nova fonte (`replace`) | `void` | Troca o áudio, toca e pausa. |
| `useAudioPlayerStatus(player)` | Hook | o player | `AudioStatus` (`playing`, `currentTime`, `duration`...) | Mostra o estado da reprodução em tempo real. |
| `RecordingPresets` | Constante | — | `HIGH_QUALITY` e `LOW_QUALITY` | Configurações de gravação prontas. |

### Fontes

- Documentação oficial do expo-audio: https://docs.expo.dev/versions/latest/sdk/audio/
- Página do pacote no npm: https://www.npmjs.com/package/expo-audio
- Código-fonte do pacote (implementação Web): https://github.com/expo/expo/tree/main/packages/expo-audio/src
- MDN – `MediaDevices.getUserMedia()`: https://developer.mozilla.org/pt-BR/docs/Web/API/MediaDevices/getUserMedia
- MDN – MediaStream Recording API (`MediaRecorder`): https://developer.mozilla.org/pt-BR/docs/Web/API/MediaStream_Recording_API
- MDN – Permissions API: https://developer.mozilla.org/pt-BR/docs/Web/API/Permissions_API
- MDN – `HTMLAudioElement`: https://developer.mozilla.org/pt-BR/docs/Web/API/HTMLAudioElement
- MDN – Contextos seguros: https://developer.mozilla.org/pt-BR/docs/Web/Security/Secure_Contexts

---

## Parte 2 – Casos de teste

### CT01 – Gravar e reproduzir um áudio (cenário normal)

| Campo | Descrição |
|---|---|
| **Identificador e título** | CT01 – Gravar e reproduzir um áudio pelo microfone |
| **Objetivo** | Verificar se o aplicativo grava o som do microfone e reproduz a gravação em seguida. |
| **Pré-condições** | Aplicativo executando com `npm run web` no Google Chrome, aberto em `http://localhost:8081`; microfone conectado; permissão do microfone ainda não negada. |
| **Passos** | 1) Clicar em "1. Solicitar permissão" e escolher "Permitir" no Chrome. <br> 2) Clicar em "2. Gravar". <br> 3) Falar por cerca de 3 segundos. <br> 4) Clicar em "3. Parar". <br> 5) Clicar em "4. Reproduzir". |
| **Dados de entrada** | Fala no microfone: "Testando a gravação com Expo Audio." |
| **Resultado esperado** | "Permissão do microfone" muda para **concedida**. Durante a gravação aparece "Gravando: sim" com o tempo subindo. Depois de parar, aparece "Gravação concluída (x s)" e "Última gravação" mostra a duração. Ao reproduzir, a frase é ouvida nos alto-falantes e aparece "Reproduzindo: sim". |
| **Resultado obtido** | A permissão foi concedida e o contador de tempo subiu durante a gravação. Ao parar, apareceu a mensagem "Gravação concluída (6.6 s)" e "Última gravação" mostrou 6.6 s. Ao clicar em "Reproduzir", a frase foi ouvida nos alto-falantes e o status mudou para "Reproduzindo: sim". Capturas: [gravando](docs/screenshots/ct01-gravando.png) e [reproduzindo](docs/screenshots/ct01-reproduzindo.png). |
| **Situação** | Aprovado |

### CT02 – Gravar com a permissão do microfone negada (cenário de exceção)

| Campo | Descrição |
|---|---|
| **Identificador e título** | CT02 – Tentar gravar com a permissão do microfone negada |
| **Objetivo** | Verificar se o aplicativo mostra uma mensagem amigável, sem travar, quando o usuário nega o microfone. |
| **Pré-condições** | Aplicativo executando com `npm run web` no Google Chrome, em `http://localhost:8081`; permissão do microfone bloqueada (no cadeado da barra de endereço, "Microfone" → "Bloquear", e depois recarregar a página). |
| **Passos** | 1) Clicar em "2. Gravar". <br> 2) Observar a mensagem exibida. |
| **Dados de entrada** | Nenhum (permissão bloqueada). |
| **Resultado esperado** | Nenhuma gravação começa. "Permissão do microfone" muda para **negada** e aparece em vermelho: "Permissão do microfone negada ou nenhum microfone encontrado. Libere o microfone no ícone de cadeado da barra de endereço do navegador e tente de novo." O app continua funcionando. |
| **Resultado obtido** | Nenhuma gravação começou. O status mudou para "negada" e a mensagem vermelha apareceu. Os outros botões continuaram respondendo normalmente. Captura: [permissão negada](docs/screenshots/ct02-permissao-negada.png). |
| **Situação** | Aprovado |

### CT03 – Reproduzir sem ter gravado (cenário de exceção, entrada vazia)

| Campo | Descrição |
|---|---|
| **Identificador e título** | CT03 – Clicar em "Reproduzir" sem nenhuma gravação |
| **Objetivo** | Verificar se o aplicativo avisa o usuário quando não existe áudio para tocar. |
| **Pré-condições** | Aplicativo executando com `npm run web` no Google Chrome, recém-aberto (página recarregada, sem gravação feita). |
| **Passos** | 1) Clicar em "4. Reproduzir". |
| **Dados de entrada** | Nenhuma gravação. |
| **Resultado esperado** | Aparece em vermelho: "Nenhuma gravação disponível. Grave um áudio antes de reproduzir." Nada é tocado e o app não trava. |
| **Resultado obtido** | A mensagem vermelha apareceu, nenhum som foi tocado e "Reproduzindo" continuou como "não". Captura: [sem gravação](docs/screenshots/ct03-sem-gravacao.png). |
| **Situação** | Aprovado |

---

## Parte 3 – Aplicativo

### Como executar

Pré-requisitos: [Node.js](https://nodejs.org/) (versão LTS) e Google Chrome.

```bash
git clone <url-deste-repositorio>
cd atividade-expo-audio
npm install
npm run web
```

Quando o terminal mostrar o endereço, abra **http://localhost:8081** no Chrome. Use sempre `localhost`, não o IP da máquina, porque o navegador só libera o microfone em contexto seguro.

Para voltar a ver o pedido de permissão depois de negar: clique no cadeado ao lado do endereço → **Microfone** → **Permitir** (ou **Redefinir permissão**) e recarregue a página.

### O que o aplicativo usa do módulo

| Recurso do expo-audio | Onde é usado |
|---|---|
| `requestRecordingPermissionsAsync()` | Botão "Solicitar permissão" e antes de cada gravação |
| `useAudioRecorder()` + `RecordingPresets.HIGH_QUALITY` | Cria o gravador |
| `prepareToRecordAsync()`, `record()`, `stop()`, `uri` | Botões "Gravar" e "Parar" |
| `useAudioRecorderState()` | Mostra "Gravando: sim/não" e o tempo da gravação |
| `useAudioPlayer()`, `replace()`, `play()` | Botão "Reproduzir" |
| `useAudioPlayerStatus()` | Mostra "Reproduzindo: sim/não" |

Os resultados aparecem na tela por meio de `useState` (status da permissão, mensagem e última gravação). A permissão é tratada pela verificação de `granted`, e as chamadas que podem falhar estão em blocos `try/catch` que exibem uma mensagem amigável.

### Capturas de tela

**CT01 – Gravando**

![CT01 gravando](docs/screenshots/ct01-gravando.png)

**CT01 – Reproduzindo a gravação**

![CT01 reproduzindo](docs/screenshots/ct01-reproduzindo.png)

**CT02 – Permissão negada**

![CT02 permissão negada](docs/screenshots/ct02-permissao-negada.png)

**CT03 – Reproduzir sem gravação**

![CT03 sem gravação](docs/screenshots/ct03-sem-gravacao.png)
