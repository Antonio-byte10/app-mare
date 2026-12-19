import { beforeEach, describe, expect, it, vi } from 'vitest';
import { escolherArquivo } from './arquivos';
import { MAX_CARACTERES_BACKUP } from './backup';

const mocks = vi.hoisted(() => ({
  escolher: vi.fn(),
  ler: vi.fn(),
  excluir: vi.fn(),
}));

vi.mock('expo-document-picker', () => ({ getDocumentAsync: mocks.escolher }));
vi.mock('expo-file-system', () => ({
  Paths: { cache: {} },
  File: class {
    text = mocks.ler;
    delete = mocks.excluir;
  },
}));
vi.mock('expo-sharing', () => ({}));
vi.mock('./useBloqueio', () => ({ semBloquear: (acao: () => Promise<unknown>) => acao() }));

beforeEach(() => vi.resetAllMocks());

describe('escolherArquivo', () => {
  it('remove a cópia temporária de um arquivo grande demais sem ler seu conteúdo', async () => {
    mocks.escolher.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///cache/grande.mare', name: 'grande.mare', size: MAX_CARACTERES_BACKUP + 1 }],
    });

    expect(await escolherArquivo()).toBe('grande');
    expect(mocks.ler).not.toHaveBeenCalled();
    expect(mocks.excluir).toHaveBeenCalledOnce();
  });
});
