import type { StateStorage } from 'zustand/middleware';
import { ehVersaoFutura } from './estado';

/**
 * Protege dados gravados por uma versão mais nova do app. Se o que está salvo tem `version`
 * maior que a atual, a leitura devolve `null` (o app não interpreta nem troca por vazio) e as
 * escritas viram no-op, para que um app antigo nunca sobrescreva dados que não entende.
 * JSON ilegível recebe a mesma proteção. Cada leitura reavalia a trava.
 */
export function protegerVersao(base: StateStorage): { storage: StateStorage; futura: () => boolean; ilegivel: () => boolean } {
  let futura = false;
  let ilegivel = false;
  const storage: StateStorage = {
    getItem: async (nome) => {
      const bruto = await base.getItem(nome);
      futura = false;
      ilegivel = false;
      if (bruto === null) return null;
      try {
        const lido: unknown = JSON.parse(bruto);
        const versao = typeof lido === 'object' && lido !== null ? (lido as { version?: unknown }).version : undefined;
        if (typeof versao === 'number' && ehVersaoFutura(versao)) {
          futura = true;
          return null;
        }
      } catch {
        ilegivel = true;
        return null;
      }
      return bruto;
    },
    setItem: async (nome, valor) => {
      if (!futura && !ilegivel) await base.setItem(nome, valor);
    },
    removeItem: async (nome) => {
      if (!futura && !ilegivel) await base.removeItem(nome);
    },
  };
  return { storage, futura: () => futura, ilegivel: () => ilegivel };
}
