import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apagarTudo } from './apagarTudo';

const mocks = vi.hoisted(() => ({
  recomecarDoZero: vi.fn(),
  apagarPin: vi.fn(),
  apagarTodosSegredos: vi.fn(),
  apagarTodasAsFotos: vi.fn(),
  apagarChaveDasFotos: vi.fn(),
  limparArquivosTemporarios: vi.fn(),
  cancelarTodasNotificacoes: vi.fn(),
  trocarDisfarce: vi.fn(),
  rehydrate: vi.fn(),
  hasHydrated: vi.fn(),
  getState: vi.fn(),
  destravar: vi.fn(),
}));

vi.mock('./armazenamento', () => ({ recomecarDoZero: mocks.recomecarDoZero }));
vi.mock('./cofrePin', () => ({ apagarPin: mocks.apagarPin }));
vi.mock('./ia/segredos', () => ({ apagarTodosSegredos: mocks.apagarTodosSegredos }));
vi.mock('./fotos', () => ({
  apagarTodasAsFotos: mocks.apagarTodasAsFotos,
  apagarChaveDasFotos: mocks.apagarChaveDasFotos,
}));
vi.mock('./arquivos', () => ({ limparArquivosTemporarios: mocks.limparArquivosTemporarios }));
vi.mock('./notificacoes', () => ({ cancelarTodasNotificacoes: mocks.cancelarTodasNotificacoes }));
vi.mock('../../modules/disfarce', () => ({ trocarDisfarce: mocks.trocarDisfarce }));
vi.mock('./useBloqueio', () => ({ useBloqueio: { getState: () => ({ destravar: mocks.destravar }) } }));
vi.mock('@/store', () => ({
  useMare: {
    persist: { rehydrate: mocks.rehydrate, hasHydrated: mocks.hasHydrated },
    getState: mocks.getState,
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  mocks.hasHydrated.mockReturnValue(true);
  mocks.getState.mockReturnValue({ erroArmazenamento: false });
});

describe('apagarTudo', () => {
  it('não desprotege registros privados se o banco não puder ser apagado', async () => {
    mocks.recomecarDoZero.mockRejectedValue(new Error('falha ao apagar'));
    expect(await apagarTudo()).toEqual(['banco de dados']);
    expect(mocks.rehydrate).toHaveBeenCalledOnce();
    expect(mocks.apagarPin).not.toHaveBeenCalled();
    expect(mocks.destravar).not.toHaveBeenCalled();
    expect(mocks.trocarDisfarce).not.toHaveBeenCalled();
  });

  it('apaga o banco antes de remover PIN e só destrava depois de reidratar', async () => {
    expect(await apagarTudo()).toEqual([]);
    expect(mocks.recomecarDoZero).toHaveBeenCalledBefore(mocks.apagarPin);
    expect(mocks.rehydrate).toHaveBeenCalledBefore(mocks.destravar);
    expect(mocks.trocarDisfarce).toHaveBeenCalledWith('mare');
  });

  it('mantém a sessão bloqueada se o novo banco não abriu e relata falhas de limpeza', async () => {
    mocks.hasHydrated.mockReturnValue(false);
    mocks.apagarTodosSegredos.mockRejectedValue(new Error('cofre indisponível'));
    expect(await apagarTudo()).toEqual(['chaves da IA', 'reabrir o banco']);
    expect(mocks.apagarTodasAsFotos).toHaveBeenCalledOnce();
    expect(mocks.destravar).not.toHaveBeenCalled();
  });
});
