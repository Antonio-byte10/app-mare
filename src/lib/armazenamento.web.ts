import type { StateStorage } from 'zustand/middleware';
import { protegerArmazenamento } from './protegido';

// Somente desenvolvimento: no navegador os dados ficam em localStorage, sem criptografia.
// O app de verdade é só Android.
const protegido = protegerArmazenamento(async () => ({
  getItem: (nome) => localStorage.getItem(nome),
  setItem: (nome, valor) => localStorage.setItem(nome, valor),
  removeItem: (nome) => localStorage.removeItem(nome),
}));

export function criarArmazenamento(): StateStorage {
  return protegido.storage;
}

export function falhaAoAbrir(): boolean {
  return protegido.falhou();
}

export function dadosGuardados(): boolean {
  return protegido.dadosGuardados();
}

export function observarEscrita(fn: (falhou: boolean) => void): () => void {
  return protegido.aoMudarEscrita(fn);
}

export async function tentarAbrirNovamente(): Promise<void> {
  await protegido.reiniciar();
}

/** Mesmo `name` do persist em store.ts. */
export async function recomecarDoZero(): Promise<void> {
  await protegido.reiniciar(async () => localStorage.removeItem('mare'));
}
