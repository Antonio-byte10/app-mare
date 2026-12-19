/** "Ainda difícil" na onda: a quem a pessoa pode ligar agora. Lógica pura (a tela está em `PassoOnda`). */
import { CVV, SAMU } from '../conteudo/apoio';
import { contatosPorNome, normalizarTelefone } from './contatos';
import type { Contato, TipoHabito } from './tipos';

export type SaidaDeApoio = {
  id: string;
  tipo: 'contato' | 'cvv' | 'samu';
  titulo: string;
  subtitulo?: string;
  /** Só dígitos (e o "+"), pronto para `tel:`. */
  telefone: string;
};

/** No máximo tantos contatos de confiança na lista, para o painel não virar uma agenda. */
export const MAX_CONTATOS_NA_ONDA = 3;

type Entrada = {
  /** Hábito ativo; na onda personalizada, o SAMU entra para o álcool. */
  tipoHabito?: TipoHabito;
  contatos: readonly Contato[];
  /** Ajuste "Contatos de emergência": liga ou desliga CVV e SAMU (os contatos de confiança não dependem dele). */
  emergencia: boolean;
  /** Onda aberta pela tela de bloqueio: apenas os contatos públicos, sem indicar o hábito. */
  daTrancada: boolean;
};

/** Ordem: contatos de confiança, CVV e SAMU (no álcool ou quando o hábito está protegido). */
export function saidasDeApoio({ tipoHabito, contatos, emergencia, daTrancada }: Entrada): SaidaDeApoio[] {
  const saidas: SaidaDeApoio[] = [];
  if (!daTrancada) {
    for (const c of contatosPorNome([...contatos]).slice(0, MAX_CONTATOS_NA_ONDA)) {
      saidas.push({ id: c.id, tipo: 'contato', titulo: `Ligar para ${c.nome}`, telefone: normalizarTelefone(c.telefone) });
    }
  }
  if (emergencia) {
    saidas.push({ id: 'cvv', tipo: 'cvv', titulo: 'Ligar para o CVV · 188', subtitulo: 'apoio emocional, de graça, 24 horas', telefone: CVV.telefone });
    if (daTrancada || tipoHabito === 'alcool') {
      saidas.push({ id: 'samu', tipo: 'samu', titulo: 'Ligar para o SAMU · 192', subtitulo: daTrancada ? 'emergência médica' : 'emergência médica, como abstinência grave', telefone: SAMU.telefone });
    }
  }
  return saidas;
}
