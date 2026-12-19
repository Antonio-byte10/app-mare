import { dataValida, deslocarDia } from './datas';
import type { EstadoDia, Habito, Meta, Relato, RelatoHabito } from './tipos';

export type ResumoHabito = {
  sequenciaAtual: number;
  totalLivres: number;
  recorde: number;
  /** Dias sem relato nos últimos 7 dias (sem hoje), do mais antigo ao mais recente. */
  pendentes: string[];
  hojeRespondido: boolean;
  estados: Record<string, EstadoDia>;
  /** Percentual de dias livres/dentro da meta nos últimos 30 dias; null com menos de 7 relatos. */
  percentual30d: number | null;
};

const DIAS_PENDENTES = 7;
const DIAS_PERCENTUAL = 30;
const MIN_RELATOS_PERCENTUAL = 7;

/** Estado de um dia para uma meta: nunca "falha", só livre, dentro da meta ou deslize. */
export function estadoDoDia(meta: Meta, r: RelatoHabito): EstadoDia {
  if (!r.usou) return 'livre';
  if (meta.tipo === 'parar') return 'deslize';
  if (r.quantidade === undefined) return 'deslize';
  return r.quantidade <= meta.maxPorDia ? 'dentroDaMeta' : 'deslize';
}

const ESTADOS: readonly EstadoDia[] = ['livre', 'dentroDaMeta', 'deslize'];

/** Meta registrada junto com o relato. Dados antigos continuam usando o fallback do hábito. */
export function metaDaEntrada(meta: Meta, r?: RelatoHabito): Meta {
  const salvo = r?.metaNoRelato;
  if (salvo?.tipo === 'parar') return salvo;
  if (salvo?.tipo === 'reduzir' && Number.isFinite(salvo.maxPorDia) && salvo.maxPorDia > 0 && typeof salvo.unidade === 'string') return salvo;
  return meta;
}

/** O estado gravado no relato (com a meta daquele dia) ou, nos relatos antigos, o da meta atual. */
export function estadoDaEntrada(meta: Meta, r: RelatoHabito): EstadoDia {
  return r.estado !== undefined && ESTADOS.includes(r.estado) ? r.estado : estadoDoDia(metaDaEntrada(meta, r), r);
}

/** Vontade inteira de 0 a 10 (NaN vira 0); quantidade nunca negativa. */
export function normalizarRelatoHabito(r: RelatoHabito): RelatoHabito {
  const vontade = Number.isFinite(r.vontade) ? Math.min(10, Math.max(0, Math.round(r.vontade))) : 0;
  const normalizado: RelatoHabito = { ...r, vontade };
  if (r.quantidade !== undefined) {
    normalizado.quantidade = Number.isFinite(r.quantidade) ? Math.max(0, r.quantidade) : 0;
  }
  return normalizado;
}

/** Inteiro de 0 para cima; qualquer outra coisa (ausente, negativo, NaN) vale 0. */
export function diasAntesValidos(n: number | undefined): number {
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

export function resumoHabito(h: Habito, relatos: Relato[], hoje: string): ResumoHabito {
  const estados: Record<string, EstadoDia> = {};
  for (const relato of relatos) {
    if (relato.dia < h.inicio || relato.dia > hoje || !dataValida(relato.dia)) continue;
    const entrada = relato.habitos.find((x) => x.habitoId === h.id);
    if (!entrada) continue;
    estados[relato.dia] = estadoDaEntrada(h.meta, normalizarRelatoHabito(entrada));
  }

  // "Já estou há N dias": os dias de antes do início entram na sequência (até o primeiro deslize),
  // no total e no recorde.
  const antes = diasAntesValidos(h.diasAntes);
  let sequenciaAtual = antes;
  let totalLivres = antes;
  let recorde = antes;
  // Dias sem relato não mexem na sequência. Basta percorrer o que foi realmente
  // registrado, mesmo se o hábito tiver começado muitos anos antes.
  const dias = Object.keys(estados).sort();
  for (const d of dias) {
    const estado = estados[d];
    if (estado === 'deslize') {
      sequenciaAtual = 0;
    } else {
      sequenciaAtual += 1;
      totalLivres += 1;
      if (sequenciaAtual > recorde) recorde = sequenciaAtual;
    }
  }

  const pendentes: string[] = [];
  for (let i = DIAS_PENDENTES; i > 0; i -= 1) {
    const d = deslocarDia(hoje, -i);
    if (d >= h.inicio && !estados[d]) pendentes.push(d);
  }

  const inicioJanela = deslocarDia(hoje, -(DIAS_PERCENTUAL - 1));
  const naJanela = dias.filter((d) => d >= inicioJanela);
  const percentual30d =
    naJanela.length < MIN_RELATOS_PERCENTUAL
      ? null
      : Math.round((naJanela.filter((d) => estados[d] !== 'deslize').length / naJanela.length) * 100);

  return {
    sequenciaAtual,
    totalLivres,
    recorde,
    pendentes,
    hojeRespondido: estados[hoje] !== undefined,
    estados,
    percentual30d,
  };
}
