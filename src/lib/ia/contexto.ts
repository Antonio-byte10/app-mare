import { resumoHabito } from '../contador';
import { idDoGatilho, normalizarGatilho, rotuloGatilho } from '../gatilhos';
import type { Habito, Relato, TipoHabito } from '../tipos';

/** O hábito em termos neutros: nunca o apelido que a pessoa deu. */
const TERMOS: Record<TipoHabito, string> = {
  tabaco: 'tabaco (cigarro)',
  alcool: 'álcool',
  sexual: 'um comportamento sexual que a pessoa quer controlar',
};

const RELATOS_CONSIDERADOS = 7;
const MAX_GATILHOS = 5;

const plural = (n: number, singular: string, mais: string) => `${n} ${n === 1 ? singular : mais}`;
// Só unidades públicas e conhecidas entram no contexto, nunca o texto
// personalizado que a pessoa digitou para identificar a sua meta.
const UNIDADES_PUBLICAS = ['cigarros', 'doses', 'vezes', 'tragadas', 'copos', 'latas', 'garrafas', 'sessões', 'minutos', 'horas'];

function unidadePublica(unidade: string): string {
  const normalizada = normalizarGatilho(unidade);
  return UNIDADES_PUBLICAS.find((u) => normalizarGatilho(u) === normalizada) ?? 'unidades da meta';
}

/**
 * Monta o contexto mínimo que vai para a IA (spec 8.3): tipo de hábito em termos neutros, meta,
 * dias da sequência atual e gatilhos dos últimos 7 relatos. NUNCA entram apelido do hábito, nome,
 * telefone, contatos, notas livres, fotos ou áudios.
 * `hoje` é o dia local, "AAAA-MM-DD".
 */
export function montarContexto(habito: Habito | undefined, relatos: Relato[], hoje: string): string {
  if (!habito) return '';
  const linhas: string[] = [`- Hábito que a pessoa quer mudar: ${TERMOS[habito.tipo]}.`];

  if (habito.meta.tipo === 'parar') {
    linhas.push('- Meta: parar por completo.');
  } else {
    linhas.push(`- Meta: reduzir, no máximo ${habito.meta.maxPorDia} ${unidadePublica(habito.meta.unidade)} por dia.`);
  }

  const { sequenciaAtual } = resumoHabito(habito, relatos, hoje);
  const como = habito.meta.tipo === 'parar' ? 'sem usar' : 'dentro da meta';
  linhas.push(
    sequenciaAtual > 0
      ? `- Sequência atual: ${plural(sequenciaAtual, 'dia', 'dias')} seguidos ${como}.`
      : '- Sequência atual: recomeçando (hoje é um novo começo).',
  );

  const recentes = relatos
    .filter((r) => r.dia >= habito.inicio && r.dia <= hoje && r.habitos.some((h) => h.habitoId === habito.id))
    .sort((a, b) => b.dia.localeCompare(a.dia))
    .slice(0, RELATOS_CONSIDERADOS);
  const contagem = new Map<string, number>();
  for (const r of recentes) {
    const conhecidos = r.gatilhos.map(idDoGatilho).filter((g): g is string => g !== undefined);
    for (const g of new Set(conhecidos)) {
      contagem.set(g, (contagem.get(g) ?? 0) + 1);
    }
  }
  const gatilhos = [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_GATILHOS);
  if (gatilhos.length > 0) {
    linhas.push(`- Categorias de gatilho marcadas nos últimos relatos: ${gatilhos.map(([g]) => rotuloGatilho(g)).join(', ')}.`);
  }
  return linhas.join('\n');
}
