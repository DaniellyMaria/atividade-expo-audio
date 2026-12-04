import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

// Botão simples reaproveitado na tela
function Botao({ titulo, onPress, desabilitado, cor = '#2563eb' }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      style={[styles.botao, { backgroundColor: desabilitado ? '#9ca3af' : cor }]}
    >
      <Text style={styles.textoBotao}>{titulo}</Text>
    </Pressable>
  );
}

export default function App() {
  // Hooks do expo-audio
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);

  // Estados exibidos na tela
  const [permissao, setPermissao] = useState('não verificada');
  const [mensagem, setMensagem] = useState('Clique em "Solicitar permissão" para começar.');
  const [tipoMensagem, setTipoMensagem] = useState('info'); // info | sucesso | erro
  const [uriGravacao, setUriGravacao] = useState(null);
  const [duracaoGravada, setDuracaoGravada] = useState(0);

  function mostrar(texto, tipo = 'info') {
    setMensagem(texto);
    setTipoMensagem(tipo);
  }

  // Pede acesso ao microfone e devolve true/false
  async function solicitarPermissao() {
    try {
      const resposta = await requestRecordingPermissionsAsync();
      if (resposta.granted) {
        setPermissao('concedida');
        mostrar('Permissão do microfone concedida.', 'sucesso');
        return true;
      }
      setPermissao('negada');
      mostrar(
        'Permissão do microfone negada ou nenhum microfone encontrado. ' +
          'Libere o microfone no ícone de cadeado da barra de endereço do navegador e tente de novo.',
        'erro'
      );
      return false;
    } catch (erro) {
      setPermissao('erro');
      mostrar('Não foi possível verificar a permissão: ' + erro.message, 'erro');
      return false;
    }
  }

  async function iniciarGravacao() {
    // Sempre confere a permissão antes de gravar
    const temPermissao = await solicitarPermissao();
    if (!temPermissao) return;

    try {
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setUriGravacao(null);
      mostrar('Gravando... fale algo no microfone.', 'info');
    } catch (erro) {
      mostrar('Erro ao iniciar a gravação: ' + erro.message, 'erro');
    }
  }

  async function pararGravacao() {
    try {
      const duracao = recorderState.durationMillis;
      await recorder.stop();
      if (!recorder.uri) {
        mostrar('A gravação terminou, mas nenhum áudio foi gerado.', 'erro');
        return;
      }
      setUriGravacao(recorder.uri);
      setDuracaoGravada(duracao);
      mostrar(`Gravação concluída (${(duracao / 1000).toFixed(1)} s). Clique em "Reproduzir".`, 'sucesso');
    } catch (erro) {
      mostrar('Erro ao parar a gravação: ' + erro.message, 'erro');
    }
  }

  function reproduzir() {
    if (!uriGravacao) {
      mostrar('Nenhuma gravação disponível. Grave um áudio antes de reproduzir.', 'erro');
      return;
    }
    try {
      player.replace({ uri: uriGravacao });
      player.play();
      mostrar('Reproduzindo a gravação...', 'sucesso');
    } catch (erro) {
      mostrar('Erro ao reproduzir: ' + erro.message, 'erro');
    }
  }

  const corMensagem = { info: '#1e3a8a', sucesso: '#166534', erro: '#991b1b' }[tipoMensagem];
  const fundoMensagem = { info: '#dbeafe', sucesso: '#dcfce7', erro: '#fee2e2' }[tipoMensagem];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Gravador de Áudio</Text>
      <Text style={styles.subtitulo}>Atividade: Recursos do dispositivo com expo-audio</Text>

      <View style={styles.cartao}>
        <Text style={styles.rotulo}>Permissão do microfone: <Text style={styles.valor}>{permissao}</Text></Text>
        <Text style={styles.rotulo}>
          Gravando: <Text style={styles.valor}>{recorderState.isRecording ? 'sim' : 'não'}</Text>
          {recorderState.isRecording ? `  (${(recorderState.durationMillis / 1000).toFixed(1)} s)` : ''}
        </Text>
        <Text style={styles.rotulo}>
          Última gravação:{' '}
          <Text style={styles.valor}>
            {uriGravacao ? `${(duracaoGravada / 1000).toFixed(1)} s` : 'nenhuma'}
          </Text>
        </Text>
        <Text style={styles.rotulo}>
          Reproduzindo: <Text style={styles.valor}>{playerStatus.playing ? 'sim' : 'não'}</Text>
        </Text>
      </View>

      <Botao titulo="1. Solicitar permissão" onPress={solicitarPermissao} />
      <Botao
        titulo="2. Gravar"
        onPress={iniciarGravacao}
        desabilitado={recorderState.isRecording}
        cor="#dc2626"
      />
      <Botao
        titulo="3. Parar"
        onPress={pararGravacao}
        desabilitado={!recorderState.isRecording}
        cor="#4b5563"
      />
      <Botao titulo="4. Reproduzir" onPress={reproduzir} cor="#16a34a" />

      <View style={[styles.mensagem, { backgroundColor: fundoMensagem }]}>
        <Text style={{ color: corMensagem, fontSize: 16 }}>{mensagem}</Text>
      </View>

      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'stretch',
    padding: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#fff',
  },
  titulo: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginTop: 16 },
  subtitulo: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 20 },
  cartao: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    gap: 6,
  },
  rotulo: { fontSize: 15, color: '#374151' },
  valor: { fontWeight: 'bold', color: '#111827' },
  botao: { paddingVertical: 14, borderRadius: 8, marginBottom: 10, alignItems: 'center' },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: '600' },
  mensagem: { marginTop: 10, padding: 14, borderRadius: 8 },
});
