import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoIcone } from '@/components/BotaoIcone';
import { Chip } from '@/components/Chip';
import { Fundo } from '@/components/Fundo';
import { Segmento } from '@/components/Segmento';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { TopoTela } from '@/components/TopoTela';
import { Trio } from '@/components/Trio';
import { confirmar } from '@/lib/confirmar';
import { dataLocal, formatarData } from '@/lib/datas';
import { rotulosCanonicos } from '@/lib/gatilhos';
import { ondasDoPeriodo, resumirOndas, type PeriodoOndas } from '@/lib/historicoOndas';
import type { Fissura, Habito } from '@/lib/tipos';
import { useAgora } from '@/lib/useAgora';
import { useMare } from '@/store';
import { comAlfa, cores, fontes, raio } from '@/theme';

const PERIODOS: { valor: PeriodoOndas; rotulo: string }[] = [
  { valor: '30dias', rotulo: 'Últimos 30 dias' },
  { valor: 'todas', rotulo: 'Todo o histórico' },
];

const numero = (valor: number) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

function horario(inicio: number): string {
  return new Date(inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function CartaoOnda({ onda, habito, oculto, aoApagar }: {
  onda: Fissura;
  habito?: Habito;
  oculto: boolean;
  aoApagar: () => void;
}) {
  const data = formatarData(onda.inicio, { day: 'numeric', month: 'long', year: 'numeric' });
  const momento = `${data} · ${horario(onda.inicio)}`;
  const gatilhos = rotulosCanonicos(onda.gatilhos ?? []);
  const vontade = [onda.vontadeAntes, onda.vontadeDepois].map((v) =>
    typeof v === 'number' && v >= 0 && v <= 10 ? v : undefined,
  );
  const temVontade = vontade.some((v) => v !== undefined);
  return (
    <View style={styles.cartao}>
      <View style={styles.linha}>
        <View style={styles.textos}>
          <Texto tipo="legenda">{momento}</Texto>
          <Texto style={styles.tituloCartao} cor={onda.venceu ? cores.foam : cores.text} accessibilityRole="header">
            {onda.venceu ? 'Onda atravessada' : 'Pausa registrada'}
          </Texto>
          <View style={styles.habito}>
            {habito ? <View style={[styles.ponto, { backgroundColor: cores[habito.cor] }]} /> : null}
            <Texto tipo="legenda">{habito?.apelido ?? 'Sem hábito associado'}</Texto>
          </View>
        </View>
        <BotaoIcone icone="lixeira" accessibilityLabel={`Apagar onda de ${momento}`} onPress={aoApagar} />
      </View>

      {oculto ? null : (
        <View style={styles.detalhes}>
          {Number.isFinite(onda.duracaoSeg) && onda.duracaoSeg >= 0 ? (
            <Texto tipo="legenda" cor={cores.text}>
              {onda.duracaoSeg < 60 ? 'Menos de 1 min' : `${Math.round(onda.duracaoSeg / 60)} min`}
            </Texto>
          ) : null}
          {temVontade ? (
            <Texto tipo="legenda" cor={cores.text}>
              {vontade.map((v, i) => `${i === 0 ? 'Antes' : 'Depois'}: ${v === undefined ? '—' : numero(v)}`).join('  ·  ')}
            </Texto>
          ) : null}
        </View>
      )}

      {gatilhos.length > 0 ? (
        <View style={styles.chips}>
          {gatilhos.map((g) => <Chip key={g} cor={cores.peri}>{g}</Chip>)}
        </View>
      ) : null}
      {onda.ajudou ? (
        <View style={styles.nota}>
          <Texto tipo="legenda" cor={cores.aqua}>O que ajudou</Texto>
          <Texto>{onda.ajudou}</Texto>
        </View>
      ) : null}
    </View>
  );
}

/** Histórico local das passagens pela Onda, com filtro e médias das respostas pareadas. */
export default function Ondas() {
  const { habito } = useLocalSearchParams<{ habito?: string }>();
  const habitos = useMare((e) => e.habitos);
  const fissuras = useMare((e) => e.fissuras);
  const remover = useMare((e) => e.removerFissura);
  const oculto = useMare((e) => e.ajustes.ocultarNumeros);
  const hoje = dataLocal(useAgora());
  const { bottom } = useSafeAreaInsets();
  const [periodo, setPeriodo] = useState<PeriodoOndas>('30dias');
  const [escolhido, setEscolhido] = useState<string | undefined>(habito);
  const ativo = habitos.some((h) => h.id === escolhido) ? escolhido : undefined;
  const ondas = useMemo(() => ondasDoPeriodo(fissuras, hoje, periodo, ativo), [fissuras, hoje, periodo, ativo]);
  const resumo = useMemo(() => resumirOndas(ondas), [ondas]);

  const apagar = (onda: Fissura) => confirmar(
    'Apagar esta onda?',
    'O registro da passagem, os gatilhos e sua anotação serão removidos do histórico.',
    'Apagar',
    () => remover(onda.id),
  );

  return (
    <Fundo>
      <Tela>
        <TopoTela titulo="Minhas ondas" />
        <FlatList
          data={ondas}
          keyExtractor={(onda) => onda.id}
          style={styles.lista}
          contentContainerStyle={{ paddingBottom: Math.max(bottom, 16) + 12 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.cabecalho}>
              <Texto tipo="legenda">Olhe com calma para os momentos em que você fez uma pausa.</Texto>
              <Segmento opcoes={PERIODOS} valor={periodo} onChange={setPeriodo} accessibilityLabel="Período das ondas" />
              {habitos.length > 0 ? (
                <View style={styles.chips}>
                  <Chip ativo={!ativo} onPress={() => setEscolhido(undefined)}>Todos</Chip>
                  {habitos.map((h) => (
                    <Chip key={h.id} ativo={ativo === h.id} ponto cor={cores[h.cor]} onPress={() => setEscolhido(h.id)}>
                      {h.apelido}
                    </Chip>
                  ))}
                </View>
              ) : null}
              {!oculto && resumo.passagens > 0 ? (
                <View style={styles.resumo}>
                  <Trio
                    style={styles.trio}
                    itens={[
                      { valor: String(resumo.passagens), rotulo: 'passagens registradas' },
                      { valor: String(resumo.atravessadas), rotulo: 'ondas atravessadas', cor: cores.foam },
                    ]}
                  />
                  {resumo.vontade ? (
                    <View style={styles.media}>
                      <Texto tipo="legenda" cor={cores.text}>Intensidade média antes e depois (0 a 10)</Texto>
                      <Texto
                        style={styles.valorMedia}
                        accessibilityLabel={`Antes, ${numero(resumo.vontade.antes)}. Depois, ${numero(resumo.vontade.depois)}.`}
                      >
                        {`${numero(resumo.vontade.antes)} → ${numero(resumo.vontade.depois)}`}
                      </Texto>
                      <Texto tipo="legenda">
                        {resumo.vontade.registros === 1 ? '1 passagem com as duas respostas' : `${resumo.vontade.registros} passagens com as duas respostas`}
                      </Texto>
                    </View>
                  ) : null}
                </View>
              ) : null}
              {ondas.length > 0 ? <Texto tipo="rotulo" accessibilityRole="header">Passagens</Texto> : null}
            </View>
          }
          ListEmptyComponent={
            <View style={styles.vazio}>
              <Texto style={styles.tituloCartao}>Nenhuma passagem por aqui.</Texto>
              <Texto tipo="legenda">As ondas que você registrar com o app aberto aparecem nesta lista. Você pode escolher outro período ou hábito.</Texto>
            </View>
          }
          renderItem={({ item }) => (
            <CartaoOnda onda={item} habito={habitos.find((h) => h.id === item.habitoId)} oculto={oculto} aoApagar={() => apagar(item)} />
          )}
        />
      </Tela>
    </Fundo>
  );
}

const styles = StyleSheet.create({
  lista: { flex: 1, marginTop: 16 },
  cabecalho: { gap: 14, paddingBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  resumo: {
    borderRadius: raio.lg,
    borderWidth: 1,
    borderColor: comAlfa(cores.aqua, 0.24),
    backgroundColor: comAlfa(cores.aqua, 0.055),
    padding: 12,
  },
  trio: { marginTop: 0 },
  media: { borderTopWidth: 1, borderColor: cores.line, paddingTop: 12, gap: 4, alignItems: 'center' },
  valorMedia: { fontSize: 25, lineHeight: 32, fontFamily: fontes.display, color: cores.aqua, textAlign: 'center' },
  cartao: {
    gap: 12,
    padding: 14,
    marginBottom: 12,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.line2,
    backgroundColor: comAlfa(cores.surface, 0.45),
  },
  linha: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  textos: { flex: 1, gap: 4 },
  tituloCartao: { fontFamily: fontes.uiForte, fontSize: 16, lineHeight: 22 },
  habito: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  detalhes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  nota: { gap: 4, borderTopWidth: 1, borderColor: cores.line, paddingTop: 12 },
  vazio: { borderWidth: 1, borderColor: cores.line2, borderRadius: raio.md, padding: 16, gap: 8 },
});
