export const GITHUB_URL = 'https://github.com/Antonio-byte10/app-mare';

export const DOWNLOAD_URL = `${GITHUB_URL}/releases/latest`;

export type HabitoDemo = {
  id: 'nicotina' | 'alcool' | 'pornografia';
  label: string;
  titulo: string;
  sequencia: number;
  /** Como o app chama a sequência: quem para conta dias livres; quem reduz, dias dentro da meta. */
  legendaSequencia: string;
  totalDias: number;
  recorde: number;
  fissurasVencidas: number;
  progressoAnel: number; // 0 a 1
  proximoMarco: string;
  /** Economia só aparece quando a pessoa informa quanto gastava (como no app). */
  economia?: string;
};

export const HABITOS_DEMO: HabitoDemo[] = [
  {
    id: 'nicotina',
    label: 'Nicotina',
    titulo: 'Sem cigarro e vape',
    sequencia: 19,
    legendaSequencia: 'dias livres',
    totalDias: 43,
    recorde: 24,
    fissurasVencidas: 14,
    progressoAnel: 0.63,
    proximoMarco: '30 dias · Um mês',
    economia: 'R$ 342',
  },
  {
    id: 'alcool',
    label: 'Álcool',
    titulo: 'Reduzir o álcool',
    sequencia: 11,
    legendaSequencia: 'dias dentro da meta',
    totalDias: 29,
    recorde: 18,
    fissurasVencidas: 9,
    progressoAnel: 0.79,
    proximoMarco: '14 dias · Duas semanas na meta',
    economia: 'R$ 96',
  },
  {
    id: 'pornografia',
    label: 'Pornografia',
    titulo: 'Presença e foco',
    sequencia: 26,
    legendaSequencia: 'dias livres',
    totalDias: 51,
    recorde: 26,
    fissurasVencidas: 17,
    progressoAnel: 0.87,
    proximoMarco: '30 dias · Um mês',
  },
];

export type DiaCalendario = {
  dia: number;
  semana: string;
  estado: 'livre' | 'deslize' | 'hoje';
  vontade: number;
  resumo: string;
  gatilho?: string;
};

export const DIAS_CALENDARIO: DiaCalendario[] = [
  { dia: 10, semana: 'Seg', estado: 'livre', vontade: 2, resumo: 'Dia leve. Caminhada no fim da tarde ajudou a fechar bem.' },
  { dia: 11, semana: 'Ter', estado: 'livre', vontade: 3, resumo: 'Vontade passageira depois do almoço, passou em poucos minutos.' },
  { dia: 12, semana: 'Qua', estado: 'livre', vontade: 7, resumo: 'Onda forte à noite. Usou a Fissura agora e atravessou sem usar.', gatilho: 'Cansaço + estresse' },
  { dia: 13, semana: 'Qui', estado: 'livre', vontade: 3, resumo: 'Sono melhor. Acordou com menos tensão.' },
  { dia: 14, semana: 'Sex', estado: 'deslize', vontade: 8, resumo: 'Houve um deslize, mas sua história continua. Recomeçou com cuidado no dia seguinte.', gatilho: 'Fim de semana' },
  { dia: 15, semana: 'Sáb', estado: 'livre', vontade: 6, resumo: 'Recomeço firme. Lembrou do porquê antes de sair.', gatilho: 'Rotina quebrada' },
  { dia: 16, semana: 'Dom', estado: 'hoje', vontade: 2, resumo: 'Relato feito em menos de 1 minuto. Maré baixa hoje.' },
];

export const PADRAO_SEMANA = [
  { dia: 'Seg', nivel: 28 },
  { dia: 'Ter', nivel: 34 },
  { dia: 'Qua', nivel: 62 },
  { dia: 'Qui', nivel: 40 },
  { dia: 'Sex', nivel: 84 },
  { dia: 'Sáb', nivel: 76 },
  { dia: 'Dom', nivel: 35 },
];

/**
 * Marcos do tabaco, os mesmos do app (linha do tempo da OMS). Álcool, comportamento sexual e a
 * meta "reduzir" não têm afirmação sobre o corpo no app, então não aparecem aqui.
 */
export const MARCOS_CORPO = [
  { tempo: '1 dia', titulo: 'Monóxido de carbono no normal', detalhe: 'Em cerca de 12 horas, o monóxido de carbono no sangue volta ao normal.' },
  { tempo: '3 dias', titulo: 'O pico ficou para trás', detalhe: 'O pior período da abstinência costuma ser nos 2 ou 3 primeiros dias.' },
  { tempo: '1 semana', titulo: 'Circulação e pulmões', detalhe: 'Entre 2 e 12 semanas, a circulação e a função pulmonar costumam melhorar.' },
  { tempo: '1 mês', titulo: 'Abstinência mais leve', detalhe: 'A maior parte dos sintomas de abstinência costuma ter melhorado; tosse e falta de ar tendem a diminuir ao longo dos meses.' },
  { tempo: '1 ano', titulo: 'Coração mais protegido', detalhe: 'O risco de doença coronariana cai para cerca da metade em relação a quem continua fumando.' },
];

export type ModoDisfarce = {
  id: 'mare' | 'diario' | 'notas' | 'calma';
  nomeApp: string;
  subtitulo: string;
  notifTitulo: string;
  notifCorpo: string;
  corFundo: string;
  corAcento: string;
};

export const MODOS_DISFARCE: ModoDisfarce[] = [
  {
    id: 'mare',
    nomeApp: 'Maré',
    subtitulo: 'O nome e o símbolo do app',
    notifTitulo: 'Maré · 21:00',
    notifCorpo: 'Como foi seu dia? Leva um minuto.',
    corFundo: '#071526',
    corAcento: '#6FD3E0',
  },
  {
    id: 'diario',
    nomeApp: 'Diário',
    subtitulo: 'Parece um caderno de anotações',
    notifTitulo: 'Diário · 18:00',
    notifCorpo: 'Sua semana está pronta para um olhar gentil.',
    corFundo: '#162336',
    corAcento: '#F2C98A',
  },
  {
    id: 'notas',
    nomeApp: 'Notas',
    subtitulo: 'Parece um bloco de notas',
    notifTitulo: 'Notas · 9:00',
    notifCorpo: 'Hoje é um dia para notar. Vale um momento só pra isso.',
    corFundo: '#19293A',
    corAcento: '#A9B6F5',
  },
  {
    id: 'calma',
    nomeApp: 'Calma',
    subtitulo: 'Parece um app de respiração',
    notifTitulo: 'Calma · 21:30',
    notifCorpo: 'Esse costuma ser um horário mais pesado. Se precisar, a onda está a um toque.',
    corFundo: '#102A33',
    corAcento: '#7FE0B5',
  },
];

export const PILARES_PRIVACIDADE = [
  {
    titulo: 'Sem conta, sem nuvem obrigatória',
    detalhe: 'Nada de e-mail, cadastro, anúncios, analytics ou relatório automático de erros.',
  },
  {
    titulo: 'Banco local cifrado com SQLCipher',
    detalhe: 'A chave nasce no aparelho e fica protegida no Android Keystore. Nunca sai do celular.',
  },
  {
    titulo: 'Backup .mare com AES-256-GCM + scrypt',
    detalhe: 'Backup automático do Android desligado. Você exporta só quando quer, protegido por senha sua.',
  },
  {
    titulo: 'Permissões bloqueadas de propósito',
    detalhe: 'Sem câmera, microfone, localização, contatos ou acesso livre à galeria. Bloqueio por PIN ou digital.',
  },
];

export const REDE_APOIO = [
  {
    sigla: 'CVV',
    numero: '188',
    descricao: 'Apoio emocional 24 horas, gratuito e sigiloso, por telefone ou chat em cvv.org.br.',
    href: 'https://cvv.org.br',
  },
  {
    sigla: 'SAMU',
    numero: '192',
    descricao: 'Em situações de emergência médica ou risco imediato.',
    href: 'tel:192',
  },
  {
    sigla: 'SUS',
    numero: 'UBS · CAPS AD',
    descricao: 'Atendimento gratuito especializado em álcool e outras drogas na rede pública.',
    href: 'https://www.gov.br/saude/pt-br',
  },
];
