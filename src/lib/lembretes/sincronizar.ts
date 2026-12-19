/**
 * Deixa os lembretes agendados conforme o plano. Uma execução por vez; pedidos que chegam durante
 * uma execução se juntam em um só (vale o mais recente). Sem permissão, cancela tudo e não pede nada:
 * quem pede é a tela de Lembretes, com explicação.
 */
import { aplicarPlano, cancelarTudo, lembretesDisponiveis, lerPermissao } from './agendador';
import { planejarLembretes, type EntradaPlano } from './plano';

export type EntradaSincronia = Omit<EntradaPlano, 'agora'>;

let execucao: Promise<void> | null = null;
let cancelamento: Promise<void> | null = null;
let proxima: EntradaSincronia | null = null;

async function executar(e: EntradaSincronia): Promise<void> {
  if ((await lerPermissao()) !== 'concedida') {
    await cancelarTudo();
    return;
  }
  await aplicarPlano(planejarLembretes({ ...e, agora: Date.now() }));
}

async function executarFila(): Promise<void> {
  try {
    while (proxima) {
      const atual = proxima;
      proxima = null;
      try {
        await executar(atual);
      } catch {
        // Falha ao agendar não pode derrubar o app; a próxima mudança tenta de novo.
      }
    }
  } finally {
    execucao = null;
  }
}

export async function sincronizarLembretes(e: EntradaSincronia): Promise<void> {
  if (!lembretesDisponiveis || cancelamento) return;
  proxima = e;
  execucao ??= executarFila();
  await execucao;
}

/** Espera o agendamento em curso, descarta pedidos antigos e cancela por último. */
export async function cancelarLembretesSincronizados(): Promise<void> {
  if (!lembretesDisponiveis) return;
  if (cancelamento) return cancelamento;
  proxima = null;
  const tarefa = (async () => {
    await execucao;
    await cancelarTudo();
  })();
  cancelamento = tarefa;
  try {
    await tarefa;
  } finally {
    cancelamento = null;
  }
}

type Ouvinte = () => void;
const ouvintes = new Set<Ouvinte>();

/** A tela de Lembretes pede um novo agendamento (ex.: a permissão acabou de ser dada). */
export function pedirReagendamento(): void {
  ouvintes.forEach((fn) => fn());
}

export function aoPedirReagendamento(fn: Ouvinte): () => void {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
}
