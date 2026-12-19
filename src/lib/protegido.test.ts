import { describe, expect, it, vi } from 'vitest';
import { protegerArmazenamento } from './protegido';
import type { StateStorage } from 'zustand/middleware';

function interno(dados: Record<string, string> = {}): StateStorage & { dados: Record<string, string> } {
  return {
    dados,
    getItem: async (n) => dados[n] ?? null,
    setItem: async (n, v) => {
      dados[n] = v;
    },
    removeItem: async (n) => {
      delete dados[n];
    },
  };
}

describe('protegerArmazenamento', () => {
  it('abre uma vez e repassa leitura e escrita', async () => {
    const base = interno({ a: '1' });
    const abrir = vi.fn(async () => base);
    const { storage, falhou } = protegerArmazenamento(abrir);
    expect(await storage.getItem('a')).toBe('1');
    await storage.setItem('b', '2');
    await storage.removeItem('a');
    expect(base.dados).toEqual({ b: '2' });
    expect(abrir).toHaveBeenCalledTimes(1);
    expect(falhou()).toBe(false);
  });

  it('se abrir falha: getItem devolve null, escrita vira no-op e falhou() fica true', async () => {
    const { storage, falhou } = protegerArmazenamento(async () => {
      throw new Error('file is not a database');
    });
    expect(await storage.getItem('a')).toBeNull();
    await expect(storage.setItem('a', '1')).resolves.toBe(false);
    await expect(storage.removeItem('a')).resolves.toBe(false);
    expect(falhou()).toBe(true);
  });

  it('se a leitura falha depois de abrir: devolve null e não escreve mais nada', async () => {
    const base = interno({ a: '1' });
    base.getItem = async () => {
      throw new Error('boom');
    };
    const { storage, falhou } = protegerArmazenamento(async () => base);
    expect(await storage.getItem('a')).toBeNull();
    expect(falhou()).toBe(true);
    await storage.setItem('a', 'novo');
    await storage.removeItem('a');
    expect(base.dados).toEqual({ a: '1' });
  });

  it('reiniciar() limpa a falha e tenta abrir de novo', async () => {
    let tentativas = 0;
    const base = interno();
    const { storage, falhou, reiniciar } = protegerArmazenamento(async () => {
      tentativas += 1;
      if (tentativas === 1) throw new Error('falha');
      return base;
    });
    expect(await storage.getItem('a')).toBeNull();
    expect(falhou()).toBe(true);
    await reiniciar();
    expect(falhou()).toBe(false);
    expect(await storage.getItem('a')).toBeNull();
    await storage.setItem('a', '1');
    expect(base.dados).toEqual({ a: '1' });
    expect(tentativas).toBe(2);
  });

  it('ordena gravações concorrentes e a leitura seguinte vê o estado mais recente', async () => {
    const base = interno();
    let liberar!: () => void;
    let iniciou!: () => void;
    const primeiraComecou = new Promise<void>((r) => { iniciou = r; });
    const primeiraTravada = new Promise<void>((r) => { liberar = r; });
    const gravar = base.setItem;
    base.setItem = async (nome, valor) => {
      if (valor === 'antigo') {
        iniciou();
        await primeiraTravada;
      }
      await gravar(nome, valor);
    };
    const { storage } = protegerArmazenamento(async () => base);
    const primeira = storage.setItem('a', 'antigo');
    await primeiraComecou;
    const segunda = storage.setItem('a', 'novo');
    const leitura = storage.getItem('a');
    liberar();
    await Promise.all([primeira, segunda]);
    expect(await leitura).toBe('novo');
  });

  it('aguarda gravações anteriores ao apagar e ignora mudanças antigas até a nova leitura', async () => {
    const base = interno({ a: 'original' });
    const { storage, reiniciar } = protegerArmazenamento(async () => base);
    const anterior = storage.setItem('a', 'anterior');
    const apagar = reiniciar(async () => { delete base.dados.a; });
    await storage.setItem('a', 'durante');
    await Promise.all([anterior, apagar]);
    await storage.setItem('a', 'antes de reidratar');
    expect(await storage.getItem('a')).toBeNull();
    await storage.setItem('a', 'novo');
    expect(base.dados.a).toBe('novo');
  });

  it('escrita que falha não vira erro solto: avisa, e avisa de novo quando volta a dar certo', async () => {
    const base = interno();
    let cheio = true;
    const setOriginal = base.setItem;
    base.setItem = async (nome, valor) => {
      if (cheio) throw new Error('SQLITE_FULL');
      return setOriginal(nome, valor);
    };
    const { storage, escritaFalhou, aoMudarEscrita, falhou } = protegerArmazenamento(async () => base);
    const avisos: boolean[] = [];
    aoMudarEscrita((f) => avisos.push(f));
    await expect(storage.setItem('a', '1')).resolves.toBe(false);
    await storage.setItem('a', '2');
    expect(escritaFalhou()).toBe(true);
    expect(falhou()).toBe(false);
    cheio = false;
    await expect(storage.setItem('a', '3')).resolves.toBe(true);
    expect(escritaFalhou()).toBe(false);
    expect(avisos).toEqual([true, false]);
    expect(base.dados).toEqual({ a: '3' });
  });

  it('só autoriza a limpeza de arquivos depois de ler e guardar todas as mudanças', async () => {
    const base = interno();
    const { storage, dadosGuardados } = protegerArmazenamento(async () => base);
    expect(dadosGuardados()).toBe(false);
    await storage.getItem('a');
    expect(dadosGuardados()).toBe(true);
    const gravacao = storage.setItem('a', 'novo');
    expect(dadosGuardados()).toBe(false);
    expect(await gravacao).toBe(true);
    expect(dadosGuardados()).toBe(true);
    base.setItem = async () => { throw new Error('disco cheio'); };
    expect(await storage.setItem('a', 'falhou')).toBe(false);
    expect(dadosGuardados()).toBe(false);
  });
});
