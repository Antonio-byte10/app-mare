import { dataValida } from './datas';

const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const texto = (v: unknown): v is string => typeof v === 'string';
const numero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const booleano = (v: unknown): v is boolean => typeof v === 'boolean';
const dia = (v: unknown): boolean => texto(v) && dataValida(v);
const tipo = (v: unknown): boolean => v === 'tabaco' || v === 'alcool' || v === 'sexual';
const opcional = (v: unknown, valida: (x: unknown) => boolean): boolean => v === undefined || valida(v);
const lista = (v: unknown, valida: (x: unknown) => boolean): boolean => Array.isArray(v) && v.every(valida);
const textos = (v: unknown): boolean => lista(v, texto);

function meta(v: unknown): boolean {
  return objeto(v) && (v.tipo === 'parar' ||
    (v.tipo === 'reduzir' && numero(v.maxPorDia) && v.maxPorDia > 0 && texto(v.unidade)));
}

function habito(v: unknown): boolean {
  return objeto(v) && texto(v.id) && tipo(v.tipo) && texto(v.apelido) &&
    (v.cor === 'aqua' || v.cor === 'peri' || v.cor === 'coral' || v.cor === 'sand' || v.cor === 'foam') &&
    meta(v.meta) && dia(v.inicio) && numero(v.criadoEm) &&
    opcional(v.custoPorDiaCentavos, numero) && opcional(v.unidadesPorDia, numero) && opcional(v.diasAntes, numero);
}

function entradaRelato(v: unknown): boolean {
  return objeto(v) && texto(v.habitoId) && numero(v.vontade) && booleano(v.usou) &&
    opcional(v.quantidade, numero) && opcional(v.metaNoRelato, meta);
}

function relato(v: unknown): boolean {
  return objeto(v) && dia(v.dia) && lista(v.habitos, entradaRelato) && textos(v.gatilhos) && numero(v.salvoEm) &&
    opcional(v.nota, texto) && opcional(v.humor, numero);
}

function resultadoAvaliacao(v: unknown): boolean {
  return objeto(v) && texto(v.habitoId) && tipo(v.tipo) && numero(v.pontos) && numero(v.maximo) &&
    (v.nivel === 'leve' || v.nivel === 'moderada' || v.nivel === 'alta');
}

function avaliacao(v: unknown): boolean {
  return objeto(v) && texto(v.id) && numero(v.feitaEm) && lista(v.resultados, resultadoAvaliacao);
}

function porque(v: unknown): boolean {
  return objeto(v) && texto(v.id) && texto(v.texto) && numero(v.criadoEm) && opcional(v.foto, texto);
}

function plano(v: unknown): boolean {
  return objeto(v) && texto(v.id) && texto(v.se) && texto(v.entao) && numero(v.criadoEm) &&
    opcional(v.habitoId, texto);
}

function fissura(v: unknown): boolean {
  return objeto(v) && texto(v.id) && numero(v.inicio) && numero(v.duracaoSeg) && booleano(v.venceu) &&
    opcional(v.habitoId, texto) && opcional(v.ajudou, texto) && opcional(v.gatilhos, textos) &&
    opcional(v.vontadeAntes, numero) && opcional(v.vontadeDepois, numero);
}

function recomeco(v: unknown): boolean {
  return objeto(v) && texto(v.id) && dia(v.dia) && texto(v.habitoId) && textos(v.gatilhos) &&
    textos(v.halt) && numero(v.salvoEm) && opcional(v.oQueAcontecia, texto) && opcional(v.proximaVez, texto);
}

function mensagem(v: unknown): boolean {
  return objeto(v) && texto(v.id) && (v.papel === 'usuario' || v.papel === 'ia') && texto(v.texto) && numero(v.em);
}

function contato(v: unknown): boolean {
  return objeto(v) && texto(v.id) && texto(v.nome) && texto(v.telefone) && numero(v.criadoEm);
}

const LISTAS_OPCIONAIS: Record<string, (v: unknown) => boolean> = {
  avaliacoes: avaliacao,
  porques: porque,
  planos: plano,
  fissuras: fissura,
  recomecos: recomeco,
  conversa: mensagem,
  contatos: contato,
};

function ajustes(v: unknown): boolean {
  if (!objeto(v)) return false;
  // O bloqueio malformado não pode ser interpretado como uma escolha de desativá-lo.
  return opcional(v.bloqueio, (b) => objeto(b) && booleano(b.ligado));
}

/**
 * Verifica os registros antes de hidratar ou restaurar. Campos extras e listas que
 * ainda não existiam nas versões antigas são aceitos, mas listas e entradas
 * malformadas são rejeitadas em vez de sobrescrever silenciosamente os dados.
 */
export function registrosValidos(v: unknown): boolean {
  return objeto(v) && lista(v.habitos, habito) && lista(v.relatos, relato) &&
    opcional(v.ajustes, ajustes) &&
    Object.entries(LISTAS_OPCIONAIS).every(([nome, valida]) => opcional(v[nome], (itens) => lista(itens, valida)));
}
