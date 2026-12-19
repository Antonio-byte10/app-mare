import { Platform } from 'react-native';

/**
 * Cancela todos os lembretes agendados (usado ao apagar tudo). Módulo fino e isolado: o
 * agendador só é carregado no celular. Aguarda trabalhos em curso para que não
 * possam reagendar notificações depois de apagadas.
 */
export async function cancelarTodasNotificacoes(): Promise<void> {
  if (Platform.OS === 'web') return;
  const { cancelarLembretesSincronizados } = await import('./lembretes/sincronizar');
  await cancelarLembretesSincronizados();
}
