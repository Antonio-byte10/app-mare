import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEMBRETES_PADRAO } from '../preferencias';
import { cancelarLembretesSincronizados, sincronizarLembretes, type EntradaSincronia } from './sincronizar';
import { aplicarPlano, cancelarTudo } from './agendador';

vi.mock('./agendador', () => ({
  lembretesDisponiveis: true,
  lerPermissao: vi.fn(async () => 'concedida'),
  aplicarPlano: vi.fn(async () => undefined),
  cancelarTudo: vi.fn(async () => undefined),
}));

const entrada: EntradaSincronia = {
  titulo: 'Maré', habitos: [], habito: undefined, relatos: [], fissuras: [], lembretes: LEMBRETES_PADRAO,
};

afterEach(() => vi.clearAllMocks());

describe('cancelarLembretesSincronizados', () => {
  it('aguarda um plano em curso e descarta pedidos antigos antes de cancelar', async () => {
    let comecou!: () => void;
    let liberar!: () => void;
    const iniciou = new Promise<void>((r) => { comecou = r; });
    const espera = new Promise<void>((r) => { liberar = r; });
    vi.mocked(aplicarPlano).mockImplementationOnce(async () => {
      comecou();
      await espera;
    });
    const primeiro = sincronizarLembretes(entrada);
    await iniciou;
    const pendente = sincronizarLembretes({ ...entrada, titulo: 'Diário' });
    const limpar = cancelarLembretesSincronizados();
    await sincronizarLembretes({ ...entrada, titulo: 'Calma' });
    expect(cancelarTudo).not.toHaveBeenCalled();
    liberar();
    await Promise.all([primeiro, pendente, limpar]);
    expect(aplicarPlano).toHaveBeenCalledOnce();
    expect(cancelarTudo).toHaveBeenCalledOnce();
    expect(vi.mocked(aplicarPlano)).toHaveBeenCalledBefore(vi.mocked(cancelarTudo));
  });
});
