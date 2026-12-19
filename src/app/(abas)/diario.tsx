import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BarrasSemana } from '@/components/BarrasSemana';
import { Calendario } from '@/components/Calendario';
import { CartaoGatilhos } from '@/components/CartaoGatilhos';
import { LinhaAjuste } from '@/components/LinhaAjuste';
import { SeletorHabito } from '@/components/SeletorHabito';
import { TelaAba } from '@/components/TelaAba';
import { Texto } from '@/components/Texto';
import { Trio } from '@/components/Trio';
import { Vazio } from '@/components/Vazio';
import { limitarMes, mesDe, resumoDoMes, type Mes } from '@/lib/calendario';
import { resumoHabito } from '@/lib/contador';
import { dataLocal } from '@/lib/datas';
import { contarGatilhos } from '@/lib/gatilhos';
import { diaDePico, vontadePorDiaDaSemana } from '@/lib/insights';
import { seDoGatilho } from '@/lib/reflexao';
import { useAgora } from '@/lib/useAgora';
import { useHabitoAtivo } from '@/lib/useHabitoAtivo';
import { useMare } from '@/store';
import { comAlfa, cores, fontes, linha, raio } from '@/theme';

const SEMANAS = 8;
/** Janela do cartão "O que mais puxa a onda". */
const DIAS_GATILHOS = 30;

export default function Diario() {
  const { habitos, ativo, escolher } = useHabitoAtivo();
  const relatos = useMare((e) => e.relatos);
  const fissuras = useMare((e) => e.fissuras);
  const router = useRouter();
  const agora = useAgora();
  // Mês que a pessoa escolheu com as setas; sem escolha, o mês de hoje.
  const [escolhido, setEscolhido] = useState<Mes | null>(null);

  const hoje = dataLocal(agora);
  const resumo = useMemo(() => (ativo ? resumoHabito(ativo, relatos, hoje) : null), [ativo, relatos, hoje]);
  const medias = useMemo(
    () => (ativo ? vontadePorDiaDaSemana(relatos, ativo.id, hoje, SEMANAS, ativo.inicio) : []),
    [ativo, relatos, hoje],
  );
  const pico = useMemo(() => diaDePico(medias), [medias]);
  const gatilhos = useMemo(
    () => (ativo ? contarGatilhos({ fissuras, relatos, hoje, dias: DIAS_GATILHOS, habitoId: ativo.id }) : []),
    [ativo, fissuras, relatos, hoje],
  );

  if (!ativo || !resumo) {
    return (
      <TelaAba>
        <Vazio />
      </TelaAba>
    );
  }

  // Sempre dentro do intervalo: trocar de hábito ou virar o dia não deixa o mês fora dele.
  const mes = limitarMes(escolhido ?? mesDe(hoje), { inicio: ativo.inicio, hoje });
  const mensal = resumoDoMes(mes, { estados: resumo.estados, inicio: ativo.inicio, hoje });
  const incluiMeta = ativo.meta.tipo === 'reduzir' || mensal.dentroDaMeta > 0;

  return (
    <TelaAba rolavel>
      <Texto tipo="titulo" style={styles.titulo} accessibilityRole="header">
        Diário
      </Texto>

      <SeletorHabito habitos={habitos} ativoId={ativo.id} onEscolher={escolher} style={styles.chips} />

      <View style={styles.calendario}>
        <Calendario
          mes={mes}
          estados={resumo.estados}
          hoje={hoje}
          inicio={ativo.inicio}
          incluiMeta={incluiMeta}
          onMes={setEscolhido}
          onDia={(dia) => router.push({ pathname: '/relato/[dia]', params: { dia, habito: ativo.id } })}
        />
      </View>

      {mensal.total > 0 ? (
        <View style={styles.resumoMes}>
          <Texto style={styles.tituloResumo} accessibilityRole="header">Resumo do mês</Texto>
          <Texto tipo="legenda">{`${mensal.registrados} de ${mensal.total} dias com relato`}</Texto>
          <Trio
            style={styles.trio}
            itens={[
              { valor: String(mensal.naMeta), rotulo: 'dias na meta', cor: cores.foam },
              { valor: String(mensal.deslize), rotulo: 'deslizes', cor: cores.sand },
              { valor: String(mensal.semRelato), rotulo: 'sem relato' },
            ]}
          />
          {incluiMeta ? (
            <Texto tipo="legenda">{`${mensal.livre} sem uso · ${mensal.dentroDaMeta} dentro da meta com uso`}</Texto>
          ) : null}
        </View>
      ) : null}

      <View style={styles.divisor} />

      <LinhaAjuste
        titulo="Minhas ondas"
        subtitulo="veja as pausas, gatilhos e o que ajudou"
        icone="onda"
        onPress={() => router.push({ pathname: '/ondas', params: { habito: ativo.id } })}
      />
      <View style={styles.linha} />

      <View style={styles.barras}>
        <BarrasSemana medias={medias} pico={pico} />
      </View>

      {gatilhos.length > 0 ? (
        <>
          <View style={styles.divisor} />
          <View style={styles.barras}>
            <CartaoGatilhos
              itens={gatilhos}
              dias={DIAS_GATILHOS}
              aoTocarItem={(g) => router.push({ pathname: '/plano', params: { se: seDoGatilho(g), entao: '' } })}
            />
          </View>
        </>
      ) : null}
    </TelaAba>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 26, lineHeight: 31 },
  chips: { marginTop: 14 },
  calendario: { marginTop: 18 },
  resumoMes: {
    gap: 4, marginTop: 14, padding: 14, borderRadius: raio.md,
    backgroundColor: comAlfa(cores.surface, 0.4), borderWidth: 1, borderColor: cores.line2,
  },
  tituloResumo: { fontFamily: fontes.uiForte, fontSize: 14, lineHeight: 19 },
  trio: { marginTop: 0, paddingVertical: 8 },
  divisor: { height: linha, backgroundColor: cores.line, marginTop: 18 },
  linha: { height: linha, backgroundColor: cores.line },
  barras: { marginTop: 16 },
});
