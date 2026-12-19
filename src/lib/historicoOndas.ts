import { dataLocal, deslocarDia } from './datas';
import type { Fissura } from './tipos';

export type PeriodoOndas = '30dias' | 'todas';

/** Passagens, da mais recente à mais antiga, sem alterar o histórico original. */
export function ondasDoPeriodo(
  fissuras: readonly Fissura[],
  hoje: string,
  periodo: PeriodoOndas,
  habitoId?: string,
): Fissura[] {
  const inicio = periodo === '30dias' ? deslocarDia(hoje, -29) : undefined;
  return fissuras.filter((f) => {
    if (!Number.isFinite(f.inicio) || (habitoId && f.habitoId !== habitoId)) return false;
    const dia = dataLocal(f.inicio);
    return dia <= hoje && (!inicio || dia >= inicio);
  }).sort((a, b) => b.inicio - a.inicio);
}

export type ResumoOndas = {
  passagens: number;
  atravessadas: number;
  vontade: { antes: number; depois: number; registros: number } | null;
};

/** As médias usam apenas pares completos de uma mesma passagem. Um campo ausente não vira zero. */
export function resumirOndas(ondas: readonly Fissura[]): ResumoOndas {
  let atravessadas = 0;
  let registros = 0;
  let antes = 0;
  let depois = 0;
  const valida = (v: number | undefined): v is number => typeof v === 'number' && v >= 0 && v <= 10;
  for (const onda of ondas) {
    if (onda.venceu) atravessadas += 1;
    if (valida(onda.vontadeAntes) && valida(onda.vontadeDepois)) {
      registros += 1;
      antes += onda.vontadeAntes;
      depois += onda.vontadeDepois;
    }
  }
  return {
    passagens: ondas.length,
    atravessadas,
    vontade: registros > 0 ? { antes: antes / registros, depois: depois / registros, registros } : null,
  };
}
