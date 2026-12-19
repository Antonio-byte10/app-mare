import { normalizarRelatoHabito } from './contador';
import { dataValida, deslocarDia, meioDia } from './datas';
import type { Relato } from './tipos';

export const NOMES_DIAS: readonly string[] = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'];

export type VontadeDiaSemana = { media: number | null; relatos: number };

/** Média e quantidade de relatos por dia da semana (0 = domingo), na janela até hoje. */
export function vontadePorDiaDaSemana(relatos: Relato[], habitoId: string, hoje: string, semanas = 8, inicioHabito?: string): VontadeDiaSemana[] {
  const janela = deslocarDia(hoje, -(semanas * 7 - 1));
  const inicio = inicioHabito && inicioHabito > janela ? inicioHabito : janela;
  const somas = new Array<number>(7).fill(0);
  const contagens = new Array<number>(7).fill(0);
  const porDia = new Map<string, number>();
  for (const relato of relatos) {
    if (relato.dia < inicio || relato.dia > hoje || !dataValida(relato.dia)) continue;
    const h = relato.habitos.find((x) => x.habitoId === habitoId);
    if (h) porDia.set(relato.dia, normalizarRelatoHabito(h).vontade);
  }
  for (const [data, vontade] of porDia) {
    const dia = meioDia(data).getDay();
    somas[dia] += vontade;
    contagens[dia] += 1;
  }
  return somas.map((s, i) => ({ media: contagens[i] > 0 ? s / contagens[i] : null, relatos: contagens[i] }));
}

/**
 * Destaca uma média somente quando há pelo menos 10 relatos na janela, 2
 * observações no dia destacado e outro dia com observações repetidas.
 * A diferença para a segunda maior média precisa ser de pelo menos 1 ponto.
 */
export function diaDePico(dias: readonly VontadeDiaSemana[]): number | null {
  if (dias.reduce((t, d) => t + d.relatos, 0) < 10) return null;
  const medias = dias.flatMap((d, i) => d.media === null ? [] : [{ ...d, media: d.media, dia: i }]);
  medias.sort((a, b) => b.media - a.media);
  const [primeiro, segundo] = medias;
  if (!primeiro || !segundo || primeiro.relatos < 2 || primeiro.media - segundo.media < 1) return null;
  return medias.slice(1).some((d) => d.relatos >= 2) ? primeiro.dia : null;
}

/** Descreve a média dos relatos, sem transformar o padrão em previsão. */
export function textoPico(pico: number | null): { antes: string; destaque: string; depois: string } | null {
  if (pico === null) return null;
  const aos = pico === 0 || pico === 6;
  return { antes: `Nos seus relatos, a vontade média foi mais alta ${aos ? 'aos' : 'às'} `, destaque: NOMES_DIAS[pico], depois: '.' };
}
