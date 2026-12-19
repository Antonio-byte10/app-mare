import { describe, expect, it } from 'vitest';
import type { StateStorage } from 'zustand/middleware';
import { VERSAO_ESTADO } from './estado';
import { protegerVersao } from './guardaVersao';

function memoria(inicial: Record<string, string> = {}) {
  const dados = { ...inicial };
  const storage: StateStorage = {
    getItem: (n) => dados[n] ?? null,
    setItem: (n, v) => {
      dados[n] = v;
    },
    removeItem: (n) => {
      delete dados[n];
    },
  };
  return { dados, storage };
}

const salvo = (version: number) => JSON.stringify({
  state: { habitos: [{ id: 'a', tipo: 'tabaco', apelido: 'Fôlego', cor: 'aqua', meta: { tipo: 'parar' }, inicio: '2026-01-01', criadoEm: 1 }], relatos: [] },
  version,
});

describe('protegerVersao', () => {
  it('versão atual passa direto, sem trava', async () => {
    const { storage, dados } = memoria({ mare: salvo(VERSAO_ESTADO) });
    const g = protegerVersao(storage);
    expect(await g.storage.getItem('mare')).toBe(salvo(VERSAO_ESTADO));
    expect(g.futura()).toBe(false);
    await g.storage.setItem('mare', salvo(VERSAO_ESTADO).replace('"id":"a"', '"id":"b"'));
    expect(dados.mare).toContain('"b"');
  });

  it('versão futura: leitura devolve null, marca a trava e nada é gravado nem removido', async () => {
    const { storage, dados } = memoria({ mare: salvo(VERSAO_ESTADO + 1) });
    const g = protegerVersao(storage);
    expect(await g.storage.getItem('mare')).toBeNull();
    expect(g.futura()).toBe(true);
    await g.storage.setItem('mare', salvo(VERSAO_ESTADO));
    await g.storage.removeItem('mare');
    expect(dados.mare).toBe(salvo(VERSAO_ESTADO + 1));
  });

  it('depois de apagar o armazenamento, a próxima leitura libera as escritas', async () => {
    const { storage, dados } = memoria({ mare: salvo(VERSAO_ESTADO + 1) });
    const g = protegerVersao(storage);
    await g.storage.getItem('mare');
    delete dados.mare; // recomecarDoZero
    expect(await g.storage.getItem('mare')).toBeNull();
    expect(g.futura()).toBe(false);
    await g.storage.setItem('mare', salvo(VERSAO_ESTADO));
    expect(dados.mare).toBe(salvo(VERSAO_ESTADO));
  });

  it('JSON quebrado permite concluir a hidratação sem sobrescrever os dados antigos', async () => {
    const { storage, dados } = memoria({ mare: 'não é json' });
    const g = protegerVersao(storage);
    expect(await g.storage.getItem('mare')).toBeNull();
    expect(g.futura()).toBe(false);
    expect(g.ilegivel()).toBe(true);
    await g.storage.setItem('mare', salvo(VERSAO_ESTADO));
    await g.storage.removeItem('mare');
    expect(dados.mare).toBe('não é json');
    delete dados.mare;
    expect(await g.storage.getItem('mare')).toBeNull();
    expect(g.ilegivel()).toBe(false);
  });

  it.each([
    'null', '[]', '{}',
    '{"version":0,"state":{"habitos":[],"relatos":[]}}',
    '{"version":1.5,"state":{"habitos":[],"relatos":[]}}',
    '{"version":"2","state":{"habitos":[],"relatos":[]}}',
    '{"version":2,"state":{"habitos":[]}}',
    '{"version":2,"state":{"habitos":null,"relatos":[]}}',
    '{"version":2,"state":{"habitos":[],"relatos":[null]}}',
    '{"version":2,"state":{"habitos":[],"relatos":[],"porques":[null]}}',
    '{"version":2,"state":{"habitos":[],"relatos":[],"ajustes":{"bloqueio":{"ligado":"true"}}}}',
    '{"version":2,"state":{"habitos":[],"relatos":[],"planos":{}}}',
  ])('preserva JSON com envelope inválido: %s', async (valor) => {
    const { storage, dados } = memoria({ mare: valor });
    const g = protegerVersao(storage);
    expect(await g.storage.getItem('mare')).toBeNull();
    expect(g.ilegivel()).toBe(true);
    await g.storage.setItem('mare', salvo(VERSAO_ESTADO));
    expect(dados.mare).toBe(valor);
  });
});
