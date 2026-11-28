import { useState } from 'react';
import { m } from 'framer-motion';
import {
  BookOpen,
  Feather,
  Fingerprint,
  LockKey,
  NotePencil,
  ShieldCheck,
} from '@phosphor-icons/react';
import { MODOS_DISFARCE, PILARES_PRIVACIDADE, type ModoDisfarce } from '../data/mareContent';
import { SimboloMare } from './SimboloMare';

function IconeDisfarce({ id, cor }: { id: ModoDisfarce['id']; cor: string }) {
  if (id === 'mare') return <SimboloMare size={34} />;
  if (id === 'diario') return <BookOpen size={26} style={{ color: cor }} />;
  if (id === 'notas') return <NotePencil size={26} style={{ color: cor }} />;
  return <Feather size={26} style={{ color: cor }} />;
}

export function PrivacidadeSection() {
  const [modoId, setModoId] = useState<ModoDisfarce['id']>('calma');
  const modo = MODOS_DISFARCE.find((m) => m.id === modoId) ?? MODOS_DISFARCE[0];

  return (
    <section
      id="privacidade"
      className="border-t border-[rgba(150,190,240,0.1)] bg-[#030D19]/70 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Coluna esquerda: Modo Disfarce interativo */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6FD3E0]">
              Privacidade em primeiro lugar
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.15] font-light tracking-tight text-[#EAF2FB] sm:text-4xl">
              O que você registra fica no seu celular — e só sai quando você pede.
            </h2>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#9DB3CC]">
              Vício costuma vir acompanhado de vergonha. Por isso o Maré tem bloqueio por PIN ou
              digital, proteção de tela nos apps recentes e <span className="text-[#EAF2FB]">modo disfarce</span>.
            </p>

            {/* Simulador de disfarce */}
            <div className="mare-glass mt-8 rounded-[28px] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#7F97B3]">
                  Teste o modo disfarce
                </span>
                <span className="text-xs text-[#9DB3CC]">{modo.subtitulo}</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {MODOS_DISFARCE.map((item) => {
                  const ativo = item.id === modo.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setModoId(item.id)}
                      aria-pressed={ativo}
                      className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-medium transition-all active:scale-[0.98] ${
                        ativo
                          ? 'border-[#6FD3E0]/55 bg-[#143253] text-[#EAF2FB]'
                          : 'border-[rgba(150,190,240,0.12)] bg-[#030D19]/50 text-[#9DB3CC] hover:text-[#EAF2FB]'
                      }`}
                    >
                      {item.nomeApp}
                    </button>
                  );
                })}
              </div>

              {/* Prévia do ícone + notificação discreta */}
              <m.div
                key={modo.id}
                initial={{ opacity: 0.65, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-12"
              >
                {/* Ícone na tela inicial */}
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(150,190,240,0.12)] bg-[#030D19]/75 p-4 sm:col-span-4">
                  <div
                    style={{ backgroundColor: modo.corFundo }}
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(150,190,240,0.2)] shadow-md"
                  >
                    <IconeDisfarce id={modo.id} cor={modo.corAcento} />
                  </div>
                  <span className="mt-2 text-xs font-medium text-[#EAF2FB]">{modo.nomeApp}</span>
                  <span className="text-[10px] text-[#7F97B3]">Tela inicial</span>
                </div>

                {/* Notificação na tela de bloqueio */}
                <div className="flex flex-col justify-center rounded-2xl border border-[rgba(150,190,240,0.12)] bg-[#030D19]/75 p-4 sm:col-span-8">
                  <div className="flex items-center justify-between text-[11px] text-[#7F97B3]">
                    <span className="font-medium text-[#EAF2FB]">{modo.notifTitulo}</span>
                    <span>agora</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-[#9DB3CC]">{modo.notifCorpo}</p>
                  <p className="mt-2.5 text-[11px] text-[#7F97B3]">
                    Nunca cita o hábito na tela de bloqueio.
                  </p>
                </div>
              </m.div>
            </div>
          </div>

          {/* Coluna direita: Ledger técnico de privacidade */}
          <div className="lg:col-span-6 lg:pt-8">
            <div className="divide-y divide-[rgba(150,190,240,0.12)] border-y border-[rgba(150,190,240,0.12)]">
              {PILARES_PRIVACIDADE.map((pilar, i) => (
                <div key={pilar.titulo} className="flex items-start gap-4 py-6">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgba(150,190,240,0.16)] bg-[#0E2540]/70 text-[#6FD3E0]">
                    {i === 0 && <ShieldCheck size={18} />}
                    {i === 1 && <LockKey size={18} />}
                    {i === 2 && <LockKey size={18} />}
                    {i === 3 && <Fingerprint size={18} />}
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-[#EAF2FB]">{pilar.titulo}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#9DB3CC]">{pilar.detalhe}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs leading-relaxed text-[#7F97B3]">
              Todo o código é aberto sob licença MIT para qualquer pessoa conferir exatamente o que
              o aplicativo faz. Há também o botão <span className="text-[#EAF2FB]">Apagar tudo</span>{' '}
              com dupla confirmação para remover banco, fotos cifradas, PIN e chaves do aparelho.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
