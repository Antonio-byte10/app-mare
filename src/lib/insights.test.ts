import { describe, expect, it } from 'vitest';
import { diaDePico, NOMES_DIAS, textoPico, vontadePorDiaDaSemana } from './insights';
import type { Relato } from './tipos';

const relato = (dia: string, habitoId: string, vontade: number): Relato =>
  ({ dia, habitos: [{ habitoId, vontade, usou: false }] }) as Relato;

describe('vontadePorDiaDaSemana', () => {
  it('média por dia da semana, 0 = domingo', () => {
    const r = [relato('2026-11-20', 'a', 8), relato('2026-11-13', 'a', 6)];
    const m = vontadePorDiaDaSemana(r, 'a', '2026-11-26');
    expect(m).toHaveLength(7);
    expect(m[5]).toEqual({ media: 7, relatos: 2 });
  });
  it('dias sem relato são null e outros hábitos são ignorados', () => {
    const r = [relato('2026-11-20', 'a', 8), relato('2026-11-21', 'b', 9)];
    const m = vontadePorDiaDaSemana(r, 'a', '2026-11-26');
    expect(m[6]).toEqual({ media: null, relatos: 0 });
    expect(m[0]).toEqual({ media: null, relatos: 0 });
  });
  it('só considera a janela de semanas*7 dias até hoje', () => {
    const r = [
      relato('2026-11-20', 'a', 8), relato('2026-10-02', 'a', 0),
      relato('2026-10-01', 'a', 2), relato('2026-11-27', 'a', 1),
    ];
    const m = vontadePorDiaDaSemana(r, 'a', '2026-11-26', 8);
    expect(m[5]).toEqual({ media: 4, relatos: 2 });
  });
  it('zero é um relato válido e uma edição duplicada vale apenas uma vez', () => {
    const r = [relato('2026-11-20', 'a', 8), relato('2026-11-20', 'a', 0)];
    expect(vontadePorDiaDaSemana(r, 'a', '2026-11-26')[5]).toEqual({ media: 0, relatos: 1 });
  });
  it('ignora relatos de antes do início do hábito', () => {
    const r = [relato('2026-11-13', 'a', 10), relato('2026-11-20', 'a', 2)];
    expect(vontadePorDiaDaSemana(r, 'a', '2026-11-26', 8, '2026-11-14')[5]).toEqual({ media: 2, relatos: 1 });
  });
});

describe('diaDePico', () => {
  const dia = (media: number | null, relatos = 0) => ({ media, relatos });
  it('não destaca com menos de 10 relatos ou apenas uma observação no maior dia', () => {
    expect(diaDePico([dia(4, 4), dia(8, 5)])).toBeNull();
    expect(diaDePico([dia(4, 6), dia(8, 1), dia(3, 3)])).toBeNull();
  });
  it('destaca uma média claramente maior, sustentada por respostas em mais de um dia', () => {
    expect(diaDePico([dia(4, 6), dia(8, 4), dia(null)])).toBe(1);
  });
  it('não destaca empates, diferenças pequenas ou dias sem comparação', () => {
    expect(diaDePico([dia(5, 5), dia(5, 5)])).toBeNull();
    expect(diaDePico([dia(5.1, 5), dia(5.4, 5)])).toBeNull();
    expect(diaDePico([dia(null), dia(5, 8), dia(2, 1), dia(2, 1)])).toBeNull();
    expect(diaDePico([dia(null), dia(null)])).toBeNull();
  });
});

it('descreve o pico como média observada e usa as preposições corretas', () => {
  expect(textoPico(null)).toBeNull();
  expect(textoPico(5)).toEqual({ antes: 'Nos seus relatos, a vontade média foi mais alta às ', destaque: 'sextas', depois: '.' });
  expect(textoPico(0)?.antes).toContain('aos ');
  expect(textoPico(6)?.destaque).toBe('sábados');
});

it('NOMES_DIAS', () => {
  expect(NOMES_DIAS[0]).toBe('domingos');
  expect(NOMES_DIAS).toHaveLength(7);
});
