import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { apagarTudo } from '@/lib/apagarTudo';
import { tentarAbrirNovamente } from '@/lib/armazenamento';
import { confirmar } from '@/lib/confirmar';
import { useMare } from '@/store';
import { cores } from '@/theme';
import { Botao } from './Botao';
import { Simbolo } from './Simbolo';
import { Texto } from './Texto';

/**
 * Tela cheia no lugar do app (ver `_layout.tsx`) quando o banco existe mas não abriu. Nada foi
 * apagado: só a pessoa decide recomeçar, e só depois de confirmar.
 */
export function AvisoDados() {
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');

  const tentar = async () => {
    setOcupado(true);
    setErro('');
    try {
      await tentarAbrirNovamente();
      await useMare.persist.rehydrate();
      if (useMare.getState().erroArmazenamento) setErro('Os dados continuam indisponíveis. Tente mais tarde.');
    } catch {
      setErro('Não foi possível abrir os dados agora. Tente mais tarde.');
    } finally {
      setOcupado(false);
    }
  };

  const recomecar = () => {
    confirmar(
      'Começar do zero?',
      'Isso apaga todos os registros deste aparelho e não pode ser desfeito.',
      'Apagar e começar',
      async () => {
        setOcupado(true);
        setErro('');
        try {
          const falhas = await apagarTudo();
          if (falhas.length > 0) setErro('Não foi possível apagar todos os dados. Tente de novo.');
        } catch {
          setErro('Não foi possível recomeçar agora. Tente de novo.');
        } finally {
          setOcupado(false);
        }
      },
    );
  };

  return (
    <View style={styles.centro}>
      <Simbolo tamanho={72} />
      <Texto tipo="titulo" style={styles.frase} accessibilityRole="alert">
        Não conseguimos abrir seus dados neste aparelho. Nada foi apagado.
      </Texto>
      <Texto tipo="legenda" style={styles.apoio}>
        Você pode tentar abrir seus registros novamente ou recomeçar do zero, se preferir.
      </Texto>
      {erro ? (
        <Texto tipo="legenda" cor={cores.sand} accessibilityLiveRegion="polite" style={styles.apoio}>
          {erro}
        </Texto>
      ) : null}
      <Botao onPress={tentar} desabilitado={ocupado} style={styles.botao}>
        Tentar abrir novamente
      </Botao>
      <Botao variante="texto" onPress={recomecar} desabilitado={ocupado} style={styles.botao}>
        Começar do zero
      </Botao>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 12 },
  frase: { textAlign: 'center' },
  apoio: { textAlign: 'center' },
  botao: { alignSelf: 'stretch', marginTop: 8 },
});
