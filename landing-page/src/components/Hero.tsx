import { memo, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  AndroidLogo,
  ArrowDown,
  ArrowUpRight,
  LockSimple,
  ShieldCheck,
  Waves,
  WifiSlash,
} from '@phosphor-icons/react';
import { DOWNLOAD_URL, GITHUB_URL, HABITOS_DEMO, type HabitoDemo } from '../data/mareContent';
import { SimboloMare } from './SimboloMare';

const WaterRingPreview = memo(function WaterRingPreview({ habito }: { habito: HabitoDemo }) {
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - habito.progressoAnel);

  return (
    <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
      <svg viewBox="0 0 184 184" className="h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="mareRingGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6FD3E0" />
            <stop offset="100%" stopColor="#7FE0B5" />
          </linearGradient>
        </defs>
        <circle
          cx="92"
          cy="92"
          r={radius}
          fill="none"
          stroke="rgba(150, 190, 240, 0.12)"
          strokeWidth="6"
        />
        <m.circle
          cx="92"
          cy="92"
          r={radius}
          fill="none"
          stroke="url(#mareRingGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7F97B3]">
          Sequência atual
        </span>
        <AnimatePresence mode="wait">
          <m.span
            key={habito.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-0.5 font-[family-name:var(--font-display)] text-5xl font-light tracking-tight text-[#EAF2FB]"
          >
            {habito.sequencia}
          </m.span>
        </AnimatePresence>
        <span className="text-xs text-[#9DB3CC]">{habito.legendaSequencia}</span>
      </div>
    </div>
  );
});

const PhonePreview = memo(function PhonePreview() {
  const [habitoIdx, setHabitoIdx] = useState(0);
  const habito = HABITOS_DEMO[habitoIdx];

  return (
    <div className="relative mx-auto w-full max-w-[356px]">
      {/* Halo atmosférico bem contido (sem brilho neon) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[48px] bg-radial from-[#6FD3E0]/10 via-[#0E2540]/20 to-transparent blur-2xl"
      />

      <div className="mare-glass relative overflow-hidden rounded-[34px] p-5 sm:p-6">
        {/* Topo da tela do app */}
        <div className="flex items-center justify-between border-b border-[rgba(150,190,240,0.1)] pb-4">
          <div className="flex items-center gap-2">
            <SimboloMare size={24} />
            <div>
              <p className="text-xs font-medium text-[#EAF2FB]">{habito.titulo}</p>
              <p className="text-[11px] text-[#7F97B3]">Offline · Cifrado no aparelho</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#7FE0B5]/12 px-2.5 py-1 text-[11px] font-medium text-[#7FE0B5]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7FE0B5]" />
            Hoje
          </span>
        </div>

        {/* Seletor interativo de hábito */}
        <div
          role="group"
          aria-label="Alternar hábito na prévia do app"
          className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-[#030D19]/75 p-1"
        >
          {HABITOS_DEMO.map((item, idx) => {
            const ativo = idx === habitoIdx;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={ativo}
                onClick={() => setHabitoIdx(idx)}
                className={`relative min-h-11 rounded-xl py-2 text-xs font-medium transition-colors ${
                  ativo ? 'text-[#EAF2FB]' : 'text-[#7F97B3] hover:text-[#9DB3CC]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-xl bg-[#143253] shadow-[inset_0_1px_0_rgba(234,242,251,0.08)] transition-opacity duration-200 ${
                    ativo ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Anel de água */}
        <div className="my-5">
          <WaterRingPreview habito={habito} />
        </div>

        {/* Trio que não pune */}
        <div className="grid grid-cols-3 divide-x divide-[rgba(150,190,240,0.1)] rounded-2xl border border-[rgba(150,190,240,0.1)] bg-[#030D19]/55 py-3 text-center">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-sm font-medium text-[#EAF2FB]">
              {habito.totalDias}d
            </p>
            <p className="mt-0.5 text-[11px] text-[#7F97B3]">Total</p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-sm font-medium text-[#F2C98A]">
              {habito.recorde}d
            </p>
            <p className="mt-0.5 text-[11px] text-[#7F97B3]">Recorde</p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-sm font-medium text-[#6FD3E0]">
              {habito.fissurasVencidas}
            </p>
            <p className="mt-0.5 text-[11px] text-[#7F97B3]">Ondas</p>
          </div>
        </div>

        {/* Marco seguinte */}
        <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-[rgba(150,190,240,0.1)] bg-[#0E2540]/60 px-3.5 py-2.5">
          <div>
            <p className="text-[11px] text-[#7F97B3]">Próximo marco</p>
            <p className="text-xs font-medium text-[#EAF2FB]">{habito.proximoMarco}</p>
          </div>
          {habito.economia ? (
            <div className="text-right">
              <p className="text-[11px] text-[#7F97B3]">Economizado</p>
              <p className="font-[family-name:var(--font-mono)] text-xs font-medium text-[#7FE0B5]">
                {habito.economia}
              </p>
            </div>
          ) : null}
        </div>

        {/* Botão central Fissura agora */}
        <a
          href="#fissura"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6FD3E0] px-4 py-3 text-sm font-semibold text-[#052033] transition-transform hover:brightness-105 active:scale-[0.98]"
        >
          <Waves size={17} weight="bold" />
          <span>Fissura agora</span>
        </a>
      </div>

      <p className="mt-3 text-center text-xs text-[#7F97B3]">
        Prévia interativa · alterne entre os hábitos acima
      </p>
    </div>
  );
});

export function Hero() {
  return (
    <section
      id="topo"
      className="relative flex min-h-[calc(100dvh-64px)] items-center overflow-hidden py-14 sm:py-20 lg:py-24"
    >
      {/* Fundo sutil de mar noturno — sem neon roxo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_18%_18%,rgba(111,211,224,0.09),transparent_65%),radial-gradient(ellipse_55%_50%_at_85%_80%,rgba(242,201,138,0.05),transparent_65%)]"
      />

      <div className="relative mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Coluna esquerda — editorial assimétrica */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[rgba(150,190,240,0.16)] bg-[#0E2540]/70 px-3.5 py-1.5 text-xs text-[#9DB3CC]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6FD3E0]" />
            <span>Versão 1.1 · Android</span>
            <span className="text-[#7F97B3]">/</span>
            <span>Gratuito e open source (MIT)</span>
          </div>

          <h1 className="mt-6 max-w-[16ch] font-[family-name:var(--font-display)] text-4xl leading-[1.06] font-light tracking-[-0.025em] text-[#EAF2FB] sm:text-5xl lg:text-[3.75rem]">
            Atravessar as ondas,{' '}
            <span className="italic text-[#F2C98A]">um dia de cada vez.</span>
          </h1>

          <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-[#9DB3CC] sm:text-lg">
            O <strong className="font-medium text-[#EAF2FB]">Maré</strong> é um app de sobriedade
            offline e sem conta para quem quer parar ou diminuir{' '}
            <span className="text-[#EAF2FB]">cigarro e nicotina</span>,{' '}
            <span className="text-[#EAF2FB]">álcool</span> ou{' '}
            <span className="text-[#EAF2FB]">pornografia</span>. Sem assinatura, sem culpa e com
            privacidade real.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#6FD3E0] px-6 py-3.5 text-sm font-semibold text-[#052033] transition-all hover:brightness-105 active:scale-[0.98]"
            >
              <AndroidLogo size={17} weight="bold" />
              <span>Baixar para Android (APK)</span>
            </a>
            <a
              href="#fissura"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(150,190,240,0.2)] bg-[#0E2540]/60 px-6 py-3.5 text-sm font-medium text-[#EAF2FB] transition-all hover:border-[#6FD3E0]/45 hover:bg-[#143253] active:scale-[0.98]"
            >
              <span>Experimentar a Fissura agora</span>
              <ArrowDown size={16} weight="bold" className="text-[#6FD3E0]" />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(150,190,240,0.2)] bg-[#0E2540]/60 px-6 py-3.5 text-sm font-medium text-[#EAF2FB] transition-all hover:border-[#6FD3E0]/45 hover:bg-[#143253] active:scale-[0.98]"
            >
              <span>Explorar código no GitHub</span>
              <ArrowUpRight size={16} weight="bold" className="text-[#6FD3E0]" />
            </a>
          </div>

          {/* Faixa factual — sem números inventados */}
          <dl className="mt-10 grid max-w-xl grid-cols-1 gap-4 border-t border-[rgba(150,190,240,0.12)] pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <WifiSlash size={18} className="mt-0.5 shrink-0 text-[#6FD3E0]" />
              <div>
                <dt className="text-xs font-medium text-[#EAF2FB]">100% offline</dt>
                <dd className="text-xs text-[#7F97B3]">Funciona sem internet nem cadastro</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <LockSimple size={18} className="mt-0.5 shrink-0 text-[#F2C98A]" />
              <div>
                <dt className="text-xs font-medium text-[#EAF2FB]">Dados cifrados</dt>
                <dd className="text-xs text-[#7F97B3]">SQLCipher + cofre do Android</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#7FE0B5]" />
              <div>
                <dt className="text-xs font-medium text-[#EAF2FB]">Zero rastreio</dt>
                <dd className="text-xs text-[#7F97B3]">Sem anúncios ou analytics</dd>
              </div>
            </div>
          </dl>
        </m.div>

        {/* Coluna direita — prévia interativa fiel */}
        <m.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <PhonePreview />
        </m.div>
      </div>
    </section>
  );
}
