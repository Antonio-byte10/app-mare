import { ArrowUpRight, Heartbeat, PhoneCall } from '@phosphor-icons/react';
import { DOWNLOAD_URL, GITHUB_URL, REDE_APOIO } from '../data/mareContent';
import { SimboloMare } from './SimboloMare';

const FUNDAMENTOS = [
  'Terapia Cognitivo-Comportamental (TCC)',
  'Entrevista Motivacional',
  'Terapia de Aceitação e Compromisso (ACT)',
  'Mindfulness e Urge Surfing',
  'Prevenção de Recaída',
  'Rede pública de cuidado (SUS · CAPS AD)',
];

export function EvidenciaFooterSection() {
  return (
    <>
      {/* Evidência & Rede de Apoio */}
      <section
        id="evidencia"
        className="border-t border-[rgba(150,190,240,0.1)] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6FD3E0]">
                Baseado em evidência
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.15] font-light tracking-tight text-[#EAF2FB] sm:text-4xl">
                Informação honesta, sem prometer milagres.
              </h2>
              <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#9DB3CC]">
                As decisões do Maré partem de uma pesquisa sobre por que os hábitos compulsivos
                acontecem e o que realmente ajuda a atravessá-los. O app informa e incentiva buscar
                cuidado, mas{' '}
                <strong className="font-medium text-[#EAF2FB]">
                  não diagnostica, não prescreve e não substitui um profissional de saúde
                </strong>
                .
              </p>

              <ul className="mt-7 flex flex-wrap gap-2">
                {FUNDAMENTOS.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-[rgba(150,190,240,0.16)] bg-[#0E2540]/60 px-3.5 py-1.5 text-xs text-[#EAF2FB]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Precisa de ajuda agora? */}
            <div className="lg:col-span-6">
              <div className="rounded-[28px] border border-[rgba(150,190,240,0.14)] bg-[#0E2540]/45 p-6 sm:p-8">
                <div className="flex items-center gap-2.5 text-[#F2C98A]">
                  <Heartbeat size={20} />
                  <h3 className="text-sm font-medium uppercase tracking-[0.12em]">
                    Precisa de ajuda agora?
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9DB3CC]">
                  Se você está em sofrimento, não precisa passar por isso só. No Brasil existem
                  canais gratuitos e sigilosos:
                </p>

                <div className="mt-5 divide-y divide-[rgba(150,190,240,0.1)] border-t border-[rgba(150,190,240,0.1)]">
                  {REDE_APOIO.map((canal) => (
                    <a
                      key={canal.sigla}
                      href={canal.href}
                      target={canal.href.startsWith('http') ? '_blank' : undefined}
                      rel={canal.href.startsWith('http') ? 'noreferrer' : undefined}
                      className="group flex items-start justify-between gap-4 py-4 transition-colors hover:text-[#6FD3E0]"
                    >
                      <div>
                        <p className="flex items-center gap-2 text-sm font-medium text-[#EAF2FB] group-hover:text-[#6FD3E0]">
                          <span>{canal.sigla}</span>
                          <span className="font-[family-name:var(--font-mono)] text-[#F2C98A]">
                            {canal.numero}
                          </span>
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#9DB3CC]">
                          {canal.descricao}
                        </p>
                      </div>
                      <PhoneCall
                        size={17}
                        className="mt-0.5 shrink-0 text-[#7F97B3] transition-colors group-hover:text-[#6FD3E0]"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* CTA Final Open Source */}
          <div className="mare-glass mt-20 rounded-[32px] p-8 sm:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#7FE0B5]">
                  Projeto aberto · Licença MIT
                </p>
                <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-3xl leading-[1.15] font-light text-[#EAF2FB] sm:text-4xl">
                  Feito em aberto para quem precisa — e para quem quer melhorar.
                </h2>
                <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[#9DB3CC]">
                  Construído em Expo (React Native), TypeScript e SQLCipher. Contribuições de código,
                  design e especialmente revisões de{' '}
                  <span className="text-[#EAF2FB]">profissionais de saúde mental</span> são muito
                  bem-vindas.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
                <a
                  href={DOWNLOAD_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#6FD3E0] px-6 py-3.5 text-sm font-semibold text-[#052033] transition-all hover:brightness-105 active:scale-[0.98]"
                >
                  <span>Baixar APK</span>
                  <ArrowUpRight size={16} weight="bold" />
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(150,190,240,0.2)] px-6 py-3.5 text-sm font-medium text-[#EAF2FB] transition-all hover:border-[#6FD3E0]/45 active:scale-[0.98]"
                >
                  <span>Ver no GitHub</span>
                  <ArrowUpRight size={16} weight="bold" className="text-[#6FD3E0]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rodapé limpo */}
      <footer className="border-t border-[rgba(150,190,240,0.1)] bg-[#030D19] py-10">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3">
            <SimboloMare size={30} />
            <div>
              <p className="font-[family-name:var(--font-display)] text-base text-[#EAF2FB]">
                Maré
              </p>
              <p className="text-xs text-[#7F97B3]">A lua puxa a maré. Você também pode.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[#9DB3CC] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
            <a href="#filosofia" className="hover:text-[#EAF2FB]">
              Por que Maré
            </a>
            <a href="#fissura" className="hover:text-[#EAF2FB]">
              Fissura agora
            </a>
            <a href="#privacidade" className="hover:text-[#EAF2FB]">
              Privacidade
            </a>
            <a
              href={`${GITHUB_URL}/blob/main/PRIVACY.md`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#EAF2FB]"
            >
              Política de privacidade
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#6FD3E0] hover:underline"
            >
              GitHub · MIT
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
