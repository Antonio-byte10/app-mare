import { apagarTodosSegredos } from './ia/segredos';
import { recomecarDoZero } from './armazenamento';
import { limparArquivosTemporarios } from './arquivos';
import { apagarPin } from './cofrePin';
import { apagarChaveDasFotos, apagarTodasAsFotos } from './fotos';
import { trocarDisfarce } from '../../modules/disfarce';
import { cancelarTodasNotificacoes } from './notificacoes';
import { useBloqueio } from './useBloqueio';
import { useMare } from '@/store';

/**
 * Apaga tudo o que o Maré guarda neste aparelho: o banco cifrado e a chave dele, o PIN, a chave
 * e o código da IA, as fotos dos porquês e a chave delas, os lembretes agendados e o disfarce do ícone (este por último). Depois disso o app volta ao
 * primeiro uso, sem bloqueio. Só chamar depois de a pessoa confirmar duas vezes.
 *
 * Primeiro apaga o banco: se ele continuar disponível, o PIN e o bloqueio precisam continuar
 * protegendo os registros. Depois tenta remover todos os demais arquivos e segredos.
 * Devolve os nomes das etapas que falharam (vazio = tudo apagado).
 */
export async function apagarTudo(): Promise<string[]> {
  const falhas: string[] = [];
  const tentar = async (nome: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
    } catch {
      falhas.push(nome);
    }
  };
  try {
    await recomecarDoZero();
  } catch {
    // O banco pode continuar existindo. Reabre sem alterar o PIN nem destravar a sessão.
    try {
      await useMare.persist.rehydrate();
    } catch {
      // A tela de recuperação oferece uma nova tentativa.
    }
    return ['banco de dados'];
  }
  await tentar('PIN', apagarPin);
  await tentar('chaves da IA', apagarTodosSegredos);
  await tentar('fotos', apagarTodasAsFotos);
  await tentar('chave das fotos', apagarChaveDasFotos);
  limparArquivosTemporarios();
  await tentar('reabrir o banco', async () => {
    await useMare.persist.rehydrate();
    if (!useMare.persist.hasHydrated() || useMare.getState().erroArmazenamento) {
      throw new Error('Banco indisponível.');
    }
  });
  await tentar('lembretes', cancelarTodasNotificacoes);
  if (!falhas.includes('reabrir o banco')) useBloqueio.getState().destravar();
  // O ícone por último: alguns launchers fecham o app ao trocar o ícone, e isso não pode
  // interromper a limpeza (com o app morto no meio, sobraria dado no aparelho).
  await tentar('disfarce', () => trocarDisfarce('mare'));
  return falhas;
}
