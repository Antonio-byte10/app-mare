import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { GRUPOS, buscarArtigos } from '@/conteudo/biblioteca';
import { cores, fontes, raio } from '@/theme';
import { Icone } from './Icone';
import { DivisorAjuste, GrupoAjuste, LinhaAjuste } from './LinhaAjuste';
import { Texto } from './Texto';

/** Lista da biblioteca, em grupos e linhas finas. Serve à aba Aprender e à tela Aprender aberta por Mais. */
export function ListaAprender() {
  const router = useRouter();
  const [consulta, setConsulta] = useState('');
  const artigos = useMemo(() => buscarArtigos(consulta), [consulta]);
  const buscando = consulta.trim().length > 0;
  return (
    <View>
      <Texto tipo="legenda" style={{ marginTop: 6 }}>
        Textos curtos e sem julgamento, com a fonte de cada informação. Não substituem um profissional de saúde.
      </Texto>
      <View style={styles.busca}>
        <TextInput
          accessibilityLabel="Buscar textos por assunto"
          value={consulta}
          onChangeText={setConsulta}
          placeholder="Buscar por assunto"
          placeholderTextColor={cores.faint}
          autoCapitalize="none"
          returnKeyType="search"
          style={styles.campo}
        />
        {consulta ? (
          <Pressable onPress={() => setConsulta('')} accessibilityRole="button" accessibilityLabel="Limpar busca" style={styles.limpar}>
            <Icone nome="fechar" tamanho={19} cor={cores.muted} />
          </Pressable>
        ) : null}
      </View>
      {buscando ? (
        <Texto tipo="legenda" accessibilityLiveRegion="polite" style={styles.resultado}>
          {artigos.length === 1 ? '1 texto encontrado' : `${artigos.length} textos encontrados`}
        </Texto>
      ) : null}
      {artigos.length === 0 ? (
        <Texto style={styles.vazio} cor={cores.muted}>Nenhum texto por aqui. Tente outra palavra ou outro assunto.</Texto>
      ) : null}
      {GRUPOS.filter((grupo) => artigos.some((a) => a.grupo === grupo)).map((grupo) => (
        <View key={grupo}>
          <GrupoAjuste>{grupo}</GrupoAjuste>
          {artigos.filter((a) => a.grupo === grupo).map((a, i) => (
            <View key={a.id}>
              {i > 0 ? <DivisorAjuste /> : null}
              <LinhaAjuste
                titulo={a.titulo}
                subtitulo={`${a.resumo} · ${a.minutos} min`}
                onPress={() => router.push(`/aprender/${a.id}`)}
                accessibilityLabel={`${a.titulo}. ${a.resumo}. Leitura de ${a.minutos} minutos.`}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  busca: {
    marginTop: 16, flexDirection: 'row', alignItems: 'center', borderRadius: raio.md,
    borderWidth: 1, borderColor: cores.line2, backgroundColor: cores.surface,
  },
  campo: { flex: 1, minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, color: cores.text, fontFamily: fontes.ui, fontSize: 15 },
  limpar: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  resultado: { marginTop: 10 },
  vazio: { marginTop: 20 },
});
