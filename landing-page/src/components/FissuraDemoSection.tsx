import { memo, useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle,
  Pause,
  Play,
  Waves,
  Wind,
} from '@phosphor-icons/react';

type PassoId = 1 | 2 | 3;

// O mesmo ritmo do app: 4 segundos para dentro e 6 para fora, sem prender o ar.
const FASES_RESPIRACAO = [
  { label: 'Inspire', duracaoMs: 4000, escala: 1.24, sub: '4 segundos para dentro' },
  { label: 'Solte devagar', duracaoMs: 6000, escala: 0.88, sub: '6 segundos para fora' },
];

const RespiracaoGuiada = memo(function RespiracaoGuiada() {
  const [ativo, setAtivo] = useState(true);
  const [faseIdx, setFaseIdx] = useState(0);

  useEffect(() => {
    if (!ativo) return;
    const timeout = window.setTimeout(() => {
      setFaseIdx((prev) => (prev + 1) % FASES_RESPIRACAO.length);
    }, FASES_RESPIRACAO[faseIdx].duracaoMs);
    return () => window.clearTimeout(timeout);
  }, [ativo, faseIdx]);

  const fase = FASES_RESPIRACAO[faseIdx];

  return (
    <div className="flex flex-col items-center py-4 text-center">
      <div className="relative flex h-52 w-52 items-center justify-center">
        <m.div
          animate={{
            scale: ativo ? fase.escala : 1,
            opacity: ativo ? [0.22, 0.38, 0.22] : 0.16,
          }}
          transition={{
            scale: { duration: fase.duracaoMs / 1000, ease: 'easeInOut' },
            opacity: { duration: fase.duracaoMs / 1000, ease: 'easeInOut' },
          }}
          className="absolute h-36 w-36 rounded-full bg-[#6FD3E0]/25 blur-md"
        />
        <m.div
          animate={{ scale: ativo ? fase.escala : 1 }}
          transition={{ duration: fase.duracaoMs / 1000, ease: 'easeInOut' }}
          className="relative flex h-32 w-32 items-center justify-center rounded-full border border-[#6FD3E0]/55 bg-[#0E2540]/90 shadow-[inset_0_1px_0_rgba(234,242,251,0.12)]"
        >
          <Wind size={28} className="text-[#6FD3E0]" />
        </m.div>
      </div>

      <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-light text-[#EAF2FB]">
        {ativo ? fase.label : 'Respiração pausada'}
      </p>
      <p className="mt-1 text-xs text-[#9DB3CC]">{ativo ? fase.sub : 'Toque para retomar'}</p>

      <button
        type="button"
        onClick={() => setAtivo((v) => !v)}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[rgba(150,190,240,0.2)] bg-[#0E2540]/70 px-4 py-2 text-xs font-medium text-[#EAF2FB] transition-colors hover:border-[#6FD3E0]/45 active:scale-[0.98]"
      >
        {ativo ? <Pause size={14} weight="fill" /> : <Play size={14} weight="fill" />}
        <span>{ativo ? 'Pausar ritmo' : 'Retomar ritmo'}</span>
      </button>
    </div>
  );
});

export function FissuraDemoSection() {
  const [passo, setPasso] = useState<PassoId>(1);
  const [intensidade, setIntensidade] = useState(7);
  const [ondasVencidas, setOndasVencidas] = useState(14);
  const [concluido, setConcluido] = useState(false);

  const avancar = () => {
    if (passo === 1) {
      setPasso(2);
    } else if (passo === 2) {
      setPasso(3);
      if (!concluido) {
        setConcluido(true);
        setOndasVencidas((n) => n + 1);
      }
    } else {
      setPasso(1);
    }
  };

  return (
    <section
      id="fissura"
      className="relative border-y border-[rgba(150,190,240,0.12)] bg-[#030D19] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Lado esquerdo: explicação e seletor dos 3 passos */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6FD3E0]">
              Fissura agora · Em 3 passos
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.15] font-light tracking-tight text-[#EAF2FB] sm:text-4xl">
              Um botão no centro do app para quando a vontade aperta.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#9DB3CC]">
              Baseado na técnica de <span className="text-[#EAF2FB]">surfar a fissura</span>{' '}
              (urge surfing), o fluxo desacelera o corpo, traz seu motivo de volta para a tela e
              registra cada onda atravessada como conquista.
            </p>

            {/* Lista interativa dos 3 passos */}
            <div className="mt-8 space-y-2.5" role="group" aria-label="Passos da Fissura agora">
              {[
                {
                  id: 1 as PassoId,
                  num: '01',
                  titulo: 'Respire',
                  desc: 'Seis ciclos de 4 segundos para dentro e 6 para fora, para o corpo desacelerar.',
                },
                {
                  id: 2 as PassoId,
                  num: '02',
                  titulo: 'Surfe a onda',
                  desc: 'Fique 3 minutos com a onda e releia seu porquê. Se quiser, segure a âncora ou espere mais 10 minutos.',
                },
                {
                  id: 3 as PassoId,
                  num: '03',
                  titulo: 'Passou',
                  desc: 'Perceba que a vontade cedeu. Cada fissura vencida soma no seu histórico.',
                },
              ].map((item) => {
                const ativo = passo === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => setPasso(item.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      ativo
                        ? 'border-[#6FD3E0]/45 bg-[#0E2540]/85'
                        : 'border-[rgba(150,190,240,0.1)] bg-transparent hover:border-[rgba(150,190,240,0.22)] hover:bg-[#071526]/70'
                    }`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-[family-name:var(--font-mono)] text-xs ${
                          ativo ? 'text-[#6FD3E0]' : 'text-[#7F97B3]'
                        }`}
                      >
                        {item.num}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#EAF2FB]">{item.titulo}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#9DB3CC]">{item.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lado direito: palco interativo jogável */}
          <div className="lg:col-span-7">
            <div className="mare-glass rounded-[32px] p-6 sm:p-9">
              {/* Barra de progresso dos 3 traços (como TracosPasso.tsx do app) */}
              <div className="flex items-center justify-between gap-4">
                <div className="grid flex-1 grid-cols-3 gap-2">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className={`h-1 rounded-full transition-colors duration-300 ${
                        n <= passo ? 'bg-[#6FD3E0]' : 'bg-[rgba(150,190,240,0.16)]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#7F97B3]">
                  Passo {passo} de 3
                </span>
              </div>

              <div className="mt-6 min-h-[320px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  {passo === 1 && (
                    <m.div
                      key="passo-1"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      <RespiracaoGuiada />
                    </m.div>
                  )}

                  {passo === 2 && (
                    <m.div
                      key="passo-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6 py-2"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="vontade-slider"
                            className="text-sm font-medium text-[#EAF2FB]"
                          >
                            Como está a força da onda agora?
                          </label>
                          <span className="font-[family-name:var(--font-mono)] text-lg font-medium text-[#F2C98A]">
                            {intensidade}/10
                          </span>
                        </div>
                        <input
                          id="vontade-slider"
                          type="range"
                          min={0}
                          max={10}
                          value={intensidade}
                          onChange={(e) => setIntensidade(Number(e.target.value))}
                          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#143253] accent-[#6FD3E0]"
                        />
                        <div className="mt-1.5 flex justify-between text-[11px] text-[#7F97B3]">
                          <span>Leve</span>
                          <span>Pico da onda</span>
                          <span>Muito forte</span>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#F2C98A]/25 bg-[#F2C98A]/6 p-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F2C98A]">
                          Lembrar do meu porquê
                        </p>
                        <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-light text-[#EAF2FB]">
                          “Quero acordar com a cabeça leve amanhã e estar inteiro com quem eu amo.”
                        </p>
                        <p className="mt-2 text-xs text-[#9DB3CC]">
                          No app, você pode guardar seus próprios motivos — inclusive com uma foto
                          pessoal cifrada no aparelho.
                        </p>
                      </div>

                      <div className="flex items-center gap-3 rounded-2xl border border-[rgba(150,190,240,0.12)] bg-[#030D19]/65 px-4 py-3 text-xs text-[#9DB3CC]">
                        <Waves size={18} className="shrink-0 text-[#6FD3E0]" />
                        <span>
                          No cigarro, cada onda de fissura costuma subir, chegar ao pico e passar em
                          3 a 5 minutos.
                        </span>
                      </div>
                    </m.div>
                  )}

                  {passo === 3 && (
                    <m.div
                      key="passo-3"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col items-center py-6 text-center"
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#7FE0B5]/40 bg-[#7FE0B5]/12 text-[#7FE0B5]">
                        <CheckCircle size={32} weight="regular" />
                      </div>
                      <h3 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-light text-[#EAF2FB]">
                        A onda passou.
                      </h3>
                      <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-[#9DB3CC]">
                        Você não precisou vencer o mês inteiro — só atravessou este momento. Isso já
                        muda o caminho.
                      </p>
                      <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-[#7FE0B5]/30 bg-[#7FE0B5]/10 px-5 py-2.5">
                        <span className="font-[family-name:var(--font-mono)] text-base font-medium text-[#7FE0B5]">
                          {ondasVencidas} fissuras vencidas
                        </span>
                        <span className="text-xs text-[#9DB3CC]">registradas no aparelho</span>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(150,190,240,0.1)] pt-5">
                  <span className="text-xs text-[#7F97B3]">
                    {passo === 1 && 'Quando sentir o peito baixar, avance para o passo 2.'}
                    {passo === 2 && 'Ajuste a intensidade e avance quando a onda perder força.'}
                    {passo === 3 && 'Pronto para voltar à sua rotina com calma.'}
                  </span>
                  <button
                    type="button"
                    onClick={avancar}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#6FD3E0] px-5 py-2.5 text-sm font-semibold text-[#052033] transition-all hover:brightness-105 active:scale-[0.98]"
                  >
                    <span>
                      {passo === 1
                        ? 'Ir para Surfe a onda'
                        : passo === 2
                          ? 'A onda passou'
                          : 'Recomeçar demonstração'}
                    </span>
                    <ArrowRight size={15} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
