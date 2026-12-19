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
  dadosGuardados: () => boolean;
  aoMudarEscrita: (fn: (falhou: boolean) => void) => () => void;
} {
  let interno: Promise<StateStorage | null> | undefined;
  let falha = false;
  let fila = Promise.resolve();
  let reiniciosPendentes = 0;
  let aguardandoLeitura = false;
  let leu = false;
  let gravacoesPendentes = 0;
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

  async function alterar(operacao: (base: StateStorage) => unknown): Promise<boolean> {
    if (!podeEscrever()) return false;
    gravacoesPendentes += 1;
    try {
      return await enfileirar(async () => {
        const base = await obter();
        if (!base || falha) return false;
        try {
          await operacao(base);
          marcarEscrita(false);
          return true;
        } catch {
          marcarEscrita(true);
          return false;
        }
      });
    } finally {
      gravacoesPendentes -= 1;
    }
  }

  const storage: StateStorage = {
    getItem: (nome) => enfileirar(async () => {
      const base = await obter();
      aguardandoLeitura = false;
      if (!base || falha) return null;
      try {
        const valor = await base.getItem(nome);
        leu = true;
        return valor;
      } catch {
        falha = true;
        return null;
      }
    }),
    setItem: (nome, valor) => alterar((base) => base.setItem(nome, valor)),
    removeItem: (nome) => alterar((base) => base.removeItem(nome)),
  };

  return {
    storage,
    falhou: () => falha,
    escritaFalhou: () => falhaEscrita,
    dadosGuardados: () => leu && podeEscrever() && !falha && !falhaEscrita && gravacoesPendentes === 0,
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
          leu = false;
          aguardandoLeitura = true;
          reiniciosPendentes -= 1;
          marcarEscrita(false);
        }
      });
    },
  };
}
