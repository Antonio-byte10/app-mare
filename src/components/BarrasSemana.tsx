import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { textoPico, type VontadeDiaSemana } from '@/lib/insights';
import { comAlfa, cores, fontes } from '@/theme';
import { Degrade } from './Degrade';
import { Texto } from './Texto';

type Props = {
  /** Vontade média de 0 a 10 por dia da semana (0 = domingo); `null` sem dado. */
  medias: VontadeDiaSemana[];
  /** Dia da semana com a maior média, ou `null` se ainda não há relatos suficientes. */
  pico: number | null;
};

const LETRAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const ALTURA_MAX = 62;
const ALTURA_MIN = 5;
const SEM_DADOS: VontadeDiaSemana = { media: null, relatos: 0 };
const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const quantidade = (n: number) => n === 1 ? '1 relato' : `${n} relatos`;

/** "Vontade média por dia" (`.bars` do mockup 6): 7 barras proporcionais, a do pico em sand. */
export function BarrasSemana({ medias, pico }: Props) {
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const texto = textoPico(pico);
  const total = medias.reduce((t, d) => t + d.relatos, 0);
  const detalhe = selecionado === null ? null : medias[selecionado] ?? SEM_DADOS;
  return (
    <View>
      <View style={styles.titulo}>
        <Texto style={styles.tituloTexto} accessibilityRole="header">Vontade média por dia da semana</Texto>
        <Texto style={styles.periodo}>{`Últimas 8 semanas · ${quantidade(total)}`}</Texto>
      </View>

      <View style={styles.barras}>
        {LETRAS.map((letra, i) => {
          const { media, relatos } = medias[i] ?? SEM_DADOS;
          const destaque = i === pico;
          const altura = media === null ? ALTURA_MIN : Math.max(ALTURA_MIN, (media / 10) * ALTURA_MAX);
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityState={{ selected: selecionado === i }}
              accessibilityLabel={media === null ? `${NOMES[i]}, sem relatos` : `${NOMES[i]}, média ${numero(media)} de 10, ${quantidade(relatos)}`}
              onPress={() => setSelecionado((atual) => atual === i ? null : i)}
              style={[styles.coluna, selecionado === i && styles.selecionado]}
            >
              <View style={styles.areaBarra}>
                <Texto style={styles.valor} cor={destaque ? cores.sand : cores.text}>
                  {media === null ? '—' : numero(media)}
                </Texto>
                <View
                  style={[
                    styles.barra,
                    { height: altura },
                    media === null ? styles.barraVazia : !destaque && styles.barraNormal,
                  ]}
                >
                  {destaque ? <Degrade de={cores.sand} para={comAlfa(cores.sand, 0.35)} /> : null}
                </View>
              </View>
              <Texto style={[styles.letra, destaque && { color: cores.sand }]}>{letra}</Texto>
            </Pressable>
          );
        })}
      </View>

      <Texto style={styles.frase} accessibilityLiveRegion="polite">
        {detalhe && selecionado !== null ? (
          detalhe.media === null
            ? `${NOMES[selecionado]}: nenhum relato no período.`
            : `${NOMES[selecionado]}: média ${numero(detalhe.media)} de 10, em ${quantidade(detalhe.relatos)}.`
        ) : texto ? (
          <>
            {texto.antes}
            <Texto style={styles.destaque}>{texto.destaque}</Texto>
            {texto.depois}
          </>
        ) : (
          total === 0 ? 'Seu gráfico aparece à medida que você faz relatos.' : 'Toque em um dia para conferir quantos relatos compõem a média.'
        )}
      </Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: { gap: 2 },
  tituloTexto: { fontFamily: fontes.uiForte, fontSize: 14.5, lineHeight: 20 },
  periodo: { fontFamily: fontes.ui, fontSize: 12, lineHeight: 16, color: cores.muted },
  barras: { flexDirection: 'row', alignItems: 'stretch', gap: 4, marginTop: 12 },
  coluna: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6, padding: 3, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  selecionado: { borderColor: cores.aqua, backgroundColor: comAlfa(cores.aqua, 0.07) },
  areaBarra: { width: '100%', minHeight: 86, justifyContent: 'flex-end', gap: 4, alignItems: 'center' },
  valor: { fontFamily: fontes.uiMedia, fontSize: 11, lineHeight: 15 },
  barra: {
    width: '100%',
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    overflow: 'hidden',
  },
  barraNormal: { backgroundColor: comAlfa(cores.peri, 0.28) },
  barraVazia: { borderWidth: 1, borderColor: cores.faint, borderStyle: 'dashed' },
  letra: { fontFamily: fontes.ui, fontSize: 10.5, lineHeight: 14, color: cores.faint },
  frase: { fontFamily: fontes.ui, fontSize: 13, lineHeight: 20, color: cores.muted, marginTop: 12 },
  destaque: { fontFamily: fontes.uiForte, color: cores.sand },
});
