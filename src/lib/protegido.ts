import type { StateStorage } from 'zustand/middleware';

/**
 * Envolve um armazenamento que pode não abrir (chave perdida, arquivo ilegível).
 * Se abrir ou ler falhar, `falhou()` vira `true`, a leitura devolve `null` (o app termina de
 * carregar) e as escritas viram no-op: nada sobrescreve o arquivo ilegível.
 * `reiniciar()` limpa a falha e tenta abrir de novo na próxima chamada.
 *
 * Uma escrita que falha (disco cheio, conexão fechada) não derruba o app nem vira erro solto:
 * `escritaFalhou()` fica `true` até a próxima escrita dar certo, e `aoMudarEscrita` avisa a tela.
 */
export function protegerArmazenamento(abrir: () => Promise<StateStorage>): {
  storage: StateStorage;
  falhou: () => boolean;
  reiniciar: (preparar?: () => Promise<void>) => Promise<void>;
  escritaFalhou: () => boolean;
  aoMudarEscrita: (fn: (falhou: boolean) => void) => () => void;
} {
  let interno: Promise<StateStorage | null> | undefined;
  let falha = false;
  let fila = Promise.resolve();
  let reiniciosPendentes = 0;
  let aguardandoLeitura = false;
  let falhaEscrita = false;
  const ouvintes = new Set<(falhou: boolean) => void>();
  const marcarEscrita = (falhou: boolean) => {
    if (falhou === falhaEscrita) return;
    falhaEscrita = falhou;
    for (const fn of ouvintes) fn(falhou);
  };

  const obter = () => {
    if (!interno) {
      interno = abrir().catch(() => {
        falha = true;
        return null;
      });
    }
    return interno;
  };

  // O Zustand grava um retrato inteiro do estado a cada mudança. Uma gravação
  // mais antiga nunca pode terminar depois de uma nova e desmanchá-la.
  function enfileirar<T>(operacao: () => Promise<T>): Promise<T> {
    const tarefa = fila.then(operacao);
    fila = tarefa.then(() => undefined, () => undefined);
    return tarefa;
  }

  const podeEscrever = () => reiniciosPendentes === 0 && !aguardandoLeitura;

  const storage: StateStorage = {
    getItem: (nome) => enfileirar(async () => {
      const base = await obter();
      aguardandoLeitura = false;
      if (!base || falha) return null;
      try {
        return await base.getItem(nome);
      } catch {
        falha = true;
        return null;
      }
    }),
    setItem: async (nome, valor) => {
      if (!podeEscrever()) return;
      await enfileirar(async () => {
        const base = await obter();
        if (!base || falha) return;
        try {
          await base.setItem(nome, valor);
          marcarEscrita(false);
        } catch {
          marcarEscrita(true);
        }
      });
    },
    removeItem: async (nome) => {
      if (!podeEscrever()) return;
      await enfileirar(async () => {
        const base = await obter();
        if (base && !falha) await base.removeItem(nome);
      });
    },
  };

  return {
    storage,
    falhou: () => falha,
    escritaFalhou: () => falhaEscrita,
    aoMudarEscrita: (fn) => {
      ouvintes.add(fn);
      return () => ouvintes.delete(fn);
    },
    reiniciar: (preparar) => {
      reiniciosPendentes += 1;
      return enfileirar(async () => {
        try {
          await preparar?.();
        } finally {
          interno = undefined;
          falha = false;
          aguardandoLeitura = true;
          reiniciosPendentes -= 1;
          marcarEscrita(false);
        }
      });
    },
  };
}
