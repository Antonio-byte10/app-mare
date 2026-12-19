/** Estado do formulário do relato do dia e a conversão para `Relato`. */
import { metaDaEntrada } from './contador';
import { inteiroPositivo } from './formulario';
import type { Habito, Relato, RelatoHabito, TipoHabito } from './tipos';

export type Rascunho = {
  /** `false`: o hábito ainda não foi respondido e fica de fora do relato. */
  respondido: boolean;
  vontade: number;
  usou: boolean;
  /** Texto digitado; só vale quando a meta é reduzir e o hábito foi usado. */
  quantidade: string;
  /** Entrada antiga com uso registrado, mas sem quantidade. Pode ser editada sem inventar um valor. */
  quantidadeNaoRegistrada?: true;
};

export type Rascunhos = Record<string, Rascunho>;

/** Hábitos que já tinham começado no dia, usando a meta registrada nele quando disponível. */
export const habitosDoDia = (habitos: Habito[], dia: string, existente?: Relato) => habitos.filter((h) => h.inicio <= dia).map((h) => {
  const meta = metaDaEntrada(h.meta, existente?.habitos.find((x) => x.habitoId === h.id));
  return meta === h.meta ? h : { ...h, meta };
});

/** Primeira entrada que ainda falta no relato do dia, respeitando o início de cada hábito. */
export function primeiroHabitoSemRelato(habitos: Habito[], dia: string, existente?: Relato): Habito | undefined {
  return habitos.find((h) => h.inicio <= dia && !existente?.habitos.some((r) => r.habitoId === h.id));
}

const VERBOS: Record<TipoHabito, string> = {
  tabaco: 'fumou',
  alcool: 'bebeu',
  sexual: 'usou',
};
/** "hoje" no relato do dia; ao editar um dia passado, "nesse dia". */
const quando = (ehHoje: boolean) => (ehHoje ? 'hoje' : 'nesse dia');
export const perguntaUso = (tipo: TipoHabito, ehHoje: boolean) => `Você ${VERBOS[tipo]} ${quando(ehHoje)}?`;
export const perguntaVontade = (ehHoje: boolean) => `Quanta vontade você sentiu ${quando(ehHoje)}?`;

/** Um rascunho por hábito ativo; carrega os valores do relato salvo, se houver. */
export function rascunhoInicial(ativos: Habito[], existente?: Relato): Rascunhos {
  const rascunhos: Rascunhos = {};
  for (const h of ativos) {
    const salvo = existente?.habitos.find((x) => x.habitoId === h.id);
    rascunhos[h.id] = salvo
      ? {
          respondido: true,
          vontade: salvo.vontade,
          usou: salvo.usou,
          quantidade: salvo.quantidade !== undefined ? String(salvo.quantidade) : '',
          ...(h.meta.tipo === 'reduzir' && salvo.usou && salvo.quantidade === undefined ? { quantidadeNaoRegistrada: true as const } : {}),
        }
      : { respondido: false, vontade: 0, usou: false, quantidade: '' };
  }
  return rascunhos;
}

/**
 * Hábito que abre expandido: o escolhido na tela anterior, ou o primeiro já respondido (ao editar, os que faltam continuam
 * recolhidos em "responder" e não entram no relato sem o toque da pessoa); sem nenhum, o primeiro.
 */
export function habitoAberto(ativos: Habito[], rascunhos: Rascunhos, preferido?: string): string | undefined {
  return (ativos.find((h) => h.id === preferido) ?? ativos.find((h) => rascunhos[h.id]?.respondido) ?? ativos[0])?.id;
}

/**
 * Aplica uma mudança feita dentro do bloco do hábito. Só mexer no bloco (vontade, uso ou
 * quantidade) marca o hábito como respondido; abrir para olhar não grava nada.
 */
export function aplicarMudanca(rascunhos: Rascunhos, id: string, mudanca: Partial<Omit<Rascunho, 'respondido'>>): Rascunhos {
  const r = { ...rascunhos[id], ...mudanca, respondido: true };
  if (mudanca.usou === false || (mudanca.quantidade !== undefined && mudanca.quantidade.trim() !== '')) delete r.quantidadeNaoRegistrada;
  return { ...rascunhos, [id]: r };
}

/** Primeiro hábito respondido que não pode ser salvo (falta a quantidade). */
export const habitoComErro = (ativos: Habito[], rascunhos: Rascunhos) =>
  ativos.find((h) => rascunhos[h.id] && erroQuantidade(h, rascunhos[h.id]));

/** Na meta reduzir, quem usou precisa dizer quanto (inteiro maior que zero). */
export function erroQuantidade(h: Habito, r: Rascunho): string | undefined {
  if (!r.respondido || h.meta.tipo !== 'reduzir' || !r.usou) return undefined;
  if (r.quantidadeNaoRegistrada && r.quantidade.trim() === '') return undefined;
  return inteiroPositivo(r.quantidade, true).erro;
}

/** Texto da linha de um hábito recolhido. */
export function resumoLinha(h: Habito, r: Rascunho): string {
  if (!r.respondido) return 'responder';
  const vontade = `vontade ${r.vontade}`;
  if (!r.usou) return `${vontade} · não usou`;
  if (h.meta.tipo !== 'reduzir') return `${vontade} · usou`;
  if (r.quantidadeNaoRegistrada && !r.quantidade.trim()) return `${vontade} · sem quantidade`;
  return erroQuantidade(h, r) ? `${vontade} · falta a quantidade` : `${vontade} · ${r.quantidade.trim()} ${h.meta.unidade}`;
}

export const alternarGatilho = (gatilhos: string[], g: string) =>
  gatilhos.includes(g) ? gatilhos.filter((x) => x !== g) : [...gatilhos, g];

type Entrada = {
  dia: string;
  ativos: Habito[];
  rascunhos: Rascunhos;
  humor: Relato['humor'];
  gatilhos: string[];
  nota: string;
  agora: number;
  /** Relato já salvo no dia: as entradas de hábitos fora de `ativos` são mantidas. */
  existente?: Relato;
};

/** Monta o `Relato` com os hábitos respondidos (a validação fica a cargo de `erroQuantidade`). */
export function montarRelato({ dia, ativos, rascunhos, humor, gatilhos, nota, agora, existente }: Entrada): Relato {
  const habitos: RelatoHabito[] = [];
  for (const h of ativos) {
    const r = rascunhos[h.id];
    if (!r?.respondido) continue;
    const entrada: RelatoHabito = { habitoId: h.id, vontade: r.vontade, usou: r.usou };
    if (r.usou && h.meta.tipo === 'reduzir') {
      const quantidade = inteiroPositivo(r.quantidade).valor;
      if (quantidade !== undefined) entrada.quantidade = quantidade;
    } else if (r.usou) {
      const antiga = existente?.habitos.find((x) => x.habitoId === h.id);
      if (antiga?.usou && antiga.quantidade !== undefined) entrada.quantidade = antiga.quantidade;
    }
    habitos.push(entrada);
  }
  const ids = new Set(ativos.map((h) => h.id));
  for (const x of existente?.habitos ?? []) if (!ids.has(x.habitoId)) habitos.push(x);
  return { dia, habitos, humor, gatilhos, nota: nota.trim() || undefined, salvoEm: agora };
}
