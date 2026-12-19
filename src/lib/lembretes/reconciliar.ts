import type { Notificacao } from './plano';

type Agendada = { id: string; assinatura: unknown };

/** Assinatura da programação e do conteúdo, independente do formato nativo da data. */
export function assinaturaNotificacao(n: Notificacao): string {
  const momento = n.quando.tipo === 'data'
    ? [n.quando.tipo, n.quando.em]
    : [n.quando.tipo, n.quando.diaSemana, n.quando.hora, n.quando.minuto];
  return JSON.stringify([n.tipo, n.titulo, n.corpo, n.rota, n.categoria ?? null, momento]);
}

/** Mantém avisos iguais e substitui somente os que mudaram ou deixaram o plano. */
export function reconciliarPlano(plano: readonly Notificacao[], agendadas: readonly Agendada[]) {
  const desejadas = new Map(plano.map((n) => [n.id, assinaturaNotificacao(n)]));
  const existentes = new Map(agendadas.map((n) => [n.id, n.assinatura]));
  return {
    cancelar: agendadas.filter((n) => !desejadas.has(n.id) || desejadas.get(n.id) !== n.assinatura).map((n) => n.id),
    agendar: plano.filter((n) => desejadas.get(n.id) !== existentes.get(n.id)),
  };
}
