import { describe, expect, it } from 'vitest';
import type { Notificacao } from './plano';
import { assinaturaNotificacao, reconciliarPlano } from './reconciliar';

const aviso: Notificacao = {
  id: 'relato-2026-12-19', tipo: 'relato', titulo: 'Diário',
  corpo: 'Um momento para você.', rota: '/relato/2026-12-19',
  quando: { tipo: 'data', em: 1797714000000 },
};
const seguinte: Notificacao = { ...aviso, id: 'relato-2026-12-20', rota: '/relato/2026-12-20', quando: { tipo: 'data', em: 1797800400000 } };

describe('reconciliarPlano', () => {
  it('preserva avisos iguais sem cancelar ou reagendar', () => {
    expect(reconciliarPlano([aviso], [{ id: aviso.id, assinatura: assinaturaNotificacao(aviso) }])).toEqual({ cancelar: [], agendar: [] });
  });
  it('cancela os obsoletos, substitui mudanças de horário ou disfarce e acrescenta os novos', () => {
    const alterado = { ...aviso, titulo: 'Calma' };
    expect(reconciliarPlano([alterado, seguinte], [
      { id: aviso.id, assinatura: assinaturaNotificacao(aviso) },
      { id: 'antigo', assinatura: 'qualquer' },
    ])).toEqual({ cancelar: [aviso.id, 'antigo'], agendar: [alterado, seguinte] });
    expect(assinaturaNotificacao({ ...aviso, quando: { tipo: 'data', em: 1797717600000 } })).not.toBe(assinaturaNotificacao(aviso));
  });
  it('recria lembretes herdados sem assinatura uma única vez', () => {
    expect(reconciliarPlano([aviso], [{ id: aviso.id, assinatura: undefined }])).toEqual({ cancelar: [aviso.id], agendar: [aviso] });
  });
});
