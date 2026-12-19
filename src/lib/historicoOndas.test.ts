import { describe, expect, it } from 'vitest';
import { meioDia } from './datas';
import { ondasDoPeriodo, resumirOndas } from './historicoOndas';
import type { Fissura } from './tipos';

const hoje = '2026-12-18';
const onda = (id: string, dia: string, extra: Partial<Fissura> = {}): Fissura => ({
  id, inicio: meioDia(dia).getTime(), duracaoSeg: 180, venceu: true, ...extra,
});

describe('histórico de ondas', () => {
  it('mostra os últimos 30 dias incluindo hoje, e deixa o histórico original na mesma ordem', () => {
    const ondas = [
      onda('limite', '2026-11-19'), onda('antiga', '2026-11-18'),
      onda('hoje', hoje), onda('futura', '2026-12-19'),
    ];
    expect(ondasDoPeriodo(ondas, hoje, '30dias').map((f) => f.id)).toEqual(['hoje', 'limite']);
    expect(ondasDoPeriodo(ondas, hoje, 'todas').map((f) => f.id)).toEqual(['hoje', 'limite', 'antiga']);
    expect(ondas.map((f) => f.id)).toEqual(['limite', 'antiga', 'hoje', 'futura']);
  });

  it('filtra pelo hábito escolhido e mantém as ondas sem vínculo em Todos', () => {
    const ondas = [onda('a', hoje, { habitoId: 'a' }), onda('b', hoje, { habitoId: 'b' }), onda('indefinida', hoje)];
    expect(ondasDoPeriodo(ondas, hoje, 'todas', 'a').map((f) => f.id)).toEqual(['a']);
    expect(ondasDoPeriodo(ondas, hoje, 'todas')).toHaveLength(3);
  });

  it('usa apenas pares válidos para comparar a intensidade e preserva valores zero', () => {
    const ondas = [
      onda('1', hoje, { vontadeAntes: 8, vontadeDepois: 0 }),
      onda('2', hoje, { vontadeAntes: 4, vontadeDepois: 6 }),
      onda('3', hoje, { vontadeAntes: 10, venceu: false }),
      onda('4', hoje, { vontadeAntes: -1, vontadeDepois: 2 }),
    ];
    expect(resumirOndas(ondas)).toEqual({ passagens: 4, atravessadas: 3, vontade: { antes: 6, depois: 3, registros: 2 } });
  });

  it('não inventa uma média quando faltam respostas', () => {
    expect(resumirOndas([onda('1', hoje, { vontadeAntes: 9 })]).vontade).toBeNull();
    expect(resumirOndas([])).toEqual({ passagens: 0, atravessadas: 0, vontade: null });
  });
});
