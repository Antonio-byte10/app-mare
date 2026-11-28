import { useState } from 'react';
import { m } from 'framer-motion';
import {
  BellSimpleRinging,
  ChatCircleText,
  Compass,
  Sparkle,
} from '@phosphor-icons/react';
import { MARCOS_CORPO } from '../data/mareContent';

export function RecursosSection() {
  const [marcoAtivo, setMarcoAtivo] = useState(1);

  return (
    <section id="recursos" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6FD3E0]">
            O que vem na versão 1.0
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.15] font-light tracking-tight text-[#EAF2FB] sm:text-4xl">
            Ferramentas simples para o dia a dia, sem paywall escondido.
          </h2>
        </div>

        {/* Arquitetura editorial em faixas divididas — sem grid genérico de 3 cards iguais */}
        <div className="mt-14 divide-y divide-[rgba(150,190,240,0.12)] border-y border-[rgba(150,190,240,0.12)]">
          {/* Faixa 1: Avaliação Como você está */}
          <div className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:gap-10">
            <div className="flex items-start gap-3 lg:col-span-5">
              <Compass size={22} className="mt-1 shrink-0 text-[#6FD3E0]" />
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#7F97B3]">01</p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-light text-[#EAF2FB]">
                  Avaliação “Como você está”
                </h3>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-[60ch] text-base leading-relaxed text-[#9DB3CC]">
                No primeiro uso, uma conversa curta — uma pergunta por tela — baseada em
                questionários reconhecidos como o <span className="text-[#EAF2FB]">AUDIT-C da OMS</span>.
                O resultado ajuda a enxergar o momento atual com acolhimento e{' '}
                <strong className="font-medium text-[#EAF2FB]">nunca é diagnóstico médico</strong>.
              </p>
            </div>
          </div>

          {/* Faixa 2: Marcos do corpo e economia (interativa) */}
          <div className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:gap-10">
            <div className="flex items-start gap-3 lg:col-span-5">
              <Sparkle size={22} className="mt-1 shrink-0 text-[#7FE0B5]" />
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#7F97B3]">02</p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-light text-[#EAF2FB]">
                  Marcos e economia
                </h3>
                <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-[#9DB3CC]">
                  No cigarro, os marcos seguem a linha do tempo da OMS. No álcool, no comportamento
                  sexual e em quem escolheu reduzir, eles celebram a constância, sem prometer efeito
                  no corpo. O dinheiro economizado aparece quando você conta quanto gastava.
                </p>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="mb-3 text-xs text-[#7F97B3]">Linha do tempo do cigarro (OMS)</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Linha do tempo de marcos do cigarro">
                {MARCOS_CORPO.map((marco, idx) => {
                  const ativo = idx === marcoAtivo;
                  return (
                    <button
                      key={marco.tempo}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => setMarcoAtivo(idx)}
                      className={`min-h-11 rounded-full border px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-xs transition-all active:scale-[0.98] ${
                        ativo
                          ? 'border-[#7FE0B5]/55 bg-[#7FE0B5]/14 text-[#7FE0B5]'
                          : 'border-[rgba(150,190,240,0.15)] bg-[#0E2540]/45 text-[#9DB3CC] hover:border-[rgba(150,190,240,0.3)]'
                      }`}
                    >
                      {marco.tempo}
                    </button>
                  );
                })}
              </div>

              <m.div
                key={marcoAtivo}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-4 rounded-2xl border border-[rgba(150,190,240,0.12)] bg-[#0E2540]/50 p-5"
              >
                <p className="font-[family-name:var(--font-display)] text-xl font-light text-[#EAF2FB]">
                  {MARCOS_CORPO[marcoAtivo].titulo}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9DB3CC]">
                  {MARCOS_CORPO[marcoAtivo].detalhe}
                </p>
              </m.div>
            </div>
          </div>

          {/* Faixa 3: Lembretes Antes da onda */}
          <div className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:gap-10">
            <div className="flex items-start gap-3 lg:col-span-5">
              <BellSimpleRinging size={22} className="mt-1 shrink-0 text-[#F2C98A]" />
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#7F97B3]">03</p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-light text-[#EAF2FB]">
                  Lembretes “Antes da onda”
                </h3>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-[60ch] text-base leading-relaxed text-[#9DB3CC]">
                Notificações agendadas localmente no próprio Android, sem servidor externo. Elas
                usam o nome disfarçado do app, nunca citam o hábito e podem chegar antes dos seus
                horários mais difíceis.
              </p>
            </div>
          </div>

          {/* Faixa 4: IA opcional (BYOK) */}
          <div className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:gap-10">
            <div className="flex items-start gap-3 lg:col-span-5">
              <ChatCircleText size={22} className="mt-1 shrink-0 text-[#A9B6F5]" />
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#7F97B3]">04</p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-light text-[#EAF2FB]">
                  Conversa com IA (100% opcional)
                </h3>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-[60ch] text-base leading-relaxed text-[#9DB3CC]">
                A IA vem desligada por padrão e o app funciona por inteiro sem ela. Se você quiser
                ligar, pode conectar <span className="text-[#EAF2FB]">Gemini</span>,{' '}
                <span className="text-[#EAF2FB]">ChatGPT</span> ou{' '}
                <span className="text-[#EAF2FB]">Claude</span> usando a{' '}
                <strong className="font-medium text-[#EAF2FB]">sua própria chave</strong> (no cofre
                do celular ou em um servidor próprio no Render). Suas notas livres, nome e fotos
                nunca são enviados.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
