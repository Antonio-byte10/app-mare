/**
 * Fala com o `expo-notifications` (Android e iOS). Fino de propósito: toda a decisão do que agendar
 * está em `plano.ts`. No navegador vale `agendador.web.ts`, que não faz nada.
 * API conferida em https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';
import { cores } from '@/theme';
import type { Notificacao } from './plano';
import type { Permissao } from './agendador.tipos';
import { assinaturaNotificacao, reconciliarPlano } from './reconciliar';
import { ACAO_ABRIR_ONDA, CATEGORIA_ONDA, rotaDaResposta } from './toque';

export type { Permissao } from './agendador.tipos';

export const lembretesDisponiveis = true;

/** Canal do Android: importância padrão, sem som e com vibração curta, para não chamar atenção. */
const CANAL = 'lembretes';

let canalPronto: Promise<void> | null = null;
let categoriaPronta: Promise<void> | null = null;

function garantirCategoria(): Promise<void> {
  categoriaPronta ??= Notifications.setNotificationCategoryAsync(CATEGORIA_ONDA, [
    {
      identifier: ACAO_ABRIR_ONDA,
      buttonTitle: 'Abrir um respiro',
      options: { opensAppToForeground: true },
    },
  ]).then(() => undefined);
  return categoriaPronta.catch(() => {
    categoriaPronta = null;
  });
}

function garantirCanal(): Promise<void> {
  if (Platform.OS !== 'android') return Promise.resolve();
  canalPronto ??= Notifications.setNotificationChannelAsync(CANAL, {
    name: 'Lembretes',
    description: 'Lembretes discretos, sem som alto.',
    importance: AndroidImportance.DEFAULT,
    sound: null,
    enableVibrate: true,
    vibrationPattern: [0, 150],
    lightColor: cores.aqua,
    showBadge: false,
    // Na tela bloqueada aparece só "conteúdo oculto", mesmo que o texto já seja discreto.
    lockscreenVisibility: AndroidNotificationVisibility.PRIVATE,
  }).then(() => undefined);
  return canalPronto.catch(() => {
    canalPronto = null;
  });
}

let configurado = false;

/** Mostra a notificação mesmo com o app aberto (sem som nem selo) e cria canal e categorias. Pode repetir. */
export async function configurarNotificacoes(): Promise<void> {
  if (!configurado) {
    configurado = true;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }
  await Promise.all([garantirCanal(), garantirCategoria()]);
}

function paraPermissao(p: Notifications.NotificationPermissionsStatus): Permissao {
  if (p.granted) return 'concedida';
  return p.canAskAgain ? 'pendente' : 'negada';
}

export async function lerPermissao(): Promise<Permissao> {
  try {
    return paraPermissao(await Notifications.getPermissionsAsync());
  } catch {
    return 'indisponivel';
  }
}

/** Abre o pedido do sistema. No Android 13+ o canal precisa existir antes, senão o pedido não aparece. */
export async function pedirPermissao(): Promise<Permissao> {
  try {
    await garantirCanal();
    const r = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: false, allowSound: false },
    });
    // Recusou agora: trate como negada para a tela mostrar o caminho das configurações.
    return r.granted ? 'concedida' : 'negada';
  } catch {
    return 'indisponivel';
  }
}

/** Sincroniza apenas o que mudou, evitando janelas sem lembretes a cada ajuste. */
export async function aplicarPlano(plano: Notificacao[]): Promise<void> {
  await Promise.all([garantirCanal(), garantirCategoria()]);
  const atuais = await Notifications.getAllScheduledNotificationsAsync();
  const mudancas = reconciliarPlano(plano, atuais.map((n) => ({
    id: n.identifier,
    assinatura: n.content.data?.assinaturaMare,
  })));
  for (const id of mudancas.cancelar) {
    await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
  }
  for (const n of mudancas.agendar) {
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: n.id,
        content: {
          title: n.titulo,
          body: n.corpo,
          data: { rota: n.rota, assinaturaMare: assinaturaNotificacao(n) },
          sound: false,
          ...(n.categoria ? { categoryIdentifier: n.categoria } : {}),
        },
        trigger:
          n.quando.tipo === 'data'
            ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.quando.em, channelId: CANAL }
            : {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                weekday: n.quando.diaSemana,
                hour: n.quando.hora,
                minute: n.quando.minuto,
                channelId: CANAL,
              },
      });
    } catch {
      // Uma notificação que o sistema recusou não deve impedir as outras.
    }
  }
}

export async function cancelarTudo(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

let ultimoTratado: string | null = null;

/**
 * Chama `aoTocar` com o `data` da notificação tocada, inclusive quando o toque abriu o app (início
 * a frio). Devolve a função que para de ouvir.
 */
export function escutarToques(aoTocar: (data: unknown) => void): () => void {
  let ativo = true;
  const tratar = (r: Notifications.NotificationResponse) => {
    const rota = rotaDaResposta(
      r.actionIdentifier,
      Notifications.DEFAULT_ACTION_IDENTIFIER,
      r.notification.request.content.data,
    );
    if (!rota) return;
    const chave = `${r.notification.request.identifier}:${r.notification.date}:${r.actionIdentifier}`;
    if (chave === ultimoTratado) return;
    ultimoTratado = chave;
    // No Android, tocar num botão da notificação não a tira da bandeja sozinho.
    if (r.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      Notifications.dismissNotificationAsync(r.notification.request.identifier).catch(() => undefined);
    }
    aoTocar({ rota });
  };
  Notifications.getLastNotificationResponseAsync()
    .then((r) => {
      if (!ativo || !r) return;
      tratar(r);
      return Notifications.clearLastNotificationResponseAsync();
    })
    .catch(() => undefined);
  const assinatura = Notifications.addNotificationResponseReceivedListener(tratar);
  return () => {
    ativo = false;
    assinatura.remove();
  };
}
