import { useState } from 'react';
import { m } from 'framer-motion';
import { EyeSlash, MoonStars } from '@phosphor-icons/react';
import { DIAS_CALENDARIO, PADRAO_SEMANA } from '../data/mareContent';

export function FilosofiaSection() {
  // Dia 14 (deslize em areia) selecionado por padrão para mostrar imediatamente o diferencial
  const [diaSelecionado, setDiaSelecionado] = useState(DIAS_CALENDARIO[4]);

  return (
    <section
      id="filosofia"
      className="border-t border-[rgba(150,190,240,0.1)] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
        {/* Coluna editorial */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6FD3E0]">
            Por que Maré
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.15] font-light tracking-tight text-[#EAF2FB] sm:text-4xl">
            A maré sobe e desce todo dia, e ninguém chama isso de fracasso.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#9DB3CC]">
            A vontade funciona do mesmo jeito: vem como onda, chega ao pico e passa. Muitos apps
            cobram caro para funcionar e punem qualquer deslize zerando o contador em vermelho vivo.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#9DB3CC]">
            No Maré, tudo é livre e pensado para reduzir a vergonha. A marca junta a{' '}
            <span className="text-[#F2C98A]">lua</span> (a luz das conquistas) e a{' '}
            <span className="text-[#6FD3E0]">onda</span> (a calma).{' '}
            <em className="font-[family-name:var(--font-display)] text-[#EAF2FB]">
              A lua puxa a maré. Você também pode.
            </em>
          </p>

          <div className="mt-8 border-t border-[rgba(150,190,240,0.12)] pt-6">
            <div className="flex items-start gap-3">
              <EyeSlash size={20} className="mt-0.5 shrink-0 text-[#A9B6F5]" />
              <div>
                <h3 className="text-sm font-medium text-[#EAF2FB]">
                  Nenhuma imagem gatilho em todo o app
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#9DB3CC]">
                  Você nunca verá fotos ou ícones de cigarro, bebida ou conteúdo sexual no Maré,
                  porque estímulos visuais assim despertam a fissura.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna interativa: calendário não punitivo + padrão semanal */}
        <div className="space-y-8 lg:col-span-7">
          <div className="mare-glass rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#7F97B3]">
                  Diário com calendário
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-light text-[#EAF2FB]">
                  Um deslize não apaga sua história
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2C98A]/35 bg-[#F2C98A]/10 px-3 py-1 text-xs text-[#F2C98A]">
                <MoonStars size={14} />
                Contorno de areia, nunca vermelho
              </span>
            </div>

            <p className="mt-3 text-sm text-[#9DB3CC]">
              Toque em um dia da semana abaixo para ver como o Maré registra cada momento:
            </p>

            {/* Strip semanal clicável */}
            <div className="mt-6 grid grid-cols-7 gap-2">
              {DIAS_CALENDARIO.map((item) => {
                const selecionado = item.dia === diaSelecionado.dia;
                const estiloEstado =
                  item.estado === 'deslize'
                    ? 'border-[#F2C98A]/70 bg-[#F2C98A]/10 text-[#F2C98A]'
                    : item.estado === 'hoje'
                      ? 'border-[#EAF2FB]/45 bg-[#143253] text-[#EAF2FB]'
                      : 'border-[#7FE0B5]/35 bg-[#7FE0B5]/10 text-[#7FE0B5]';

                return (
                  <button
                    key={item.dia}
                    type="button"
                    onClick={() => setDiaSelecionado(item)}
                    aria-pressed={selecionado}
                    className={`flex flex-col items-center rounded-2xl border px-1 py-3 transition-all active:scale-[0.97] ${estiloEstado} ${
                      selecionado
                        ? 'ring-2 ring-[#EAF2FB]/50 ring-offset-2 ring-offset-[#071526]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-wider opacity-80">
                      {item.semana}
                    </span>
                    <span className="mt-1 font-[family-name:var(--font-mono)] text-sm font-medium">
                      {item.dia}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Detalhe do dia selecionado */}
            <m.div
              key={diaSelecionado.dia}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-5 rounded-2xl border border-[rgba(150,190,240,0.12)] bg-[#030D19]/70 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#7F97B3]">
                    {diaSelecionado.semana}, dia {diaSelecionado.dia}
                  </span>
                  <span className="text-[#7F97B3]">·</span>
                  <span className="text-xs font-medium text-[#EAF2FB]">
                    Vontade {diaSelecionado.vontade}/10
                  </span>
                </div>
                {diaSelecionado.gatilho && (
                  <span className="rounded-full border border-[rgba(150,190,240,0.16)] bg-[#0E2540] px-2.5 py-0.5 text-[11px] text-[#9DB3CC]">
                    Gatilho: {diaSelecionado.gatilho}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#EAF2FB]">
                {diaSelecionado.resumo}
              </p>
            </m.div>

            {/* Legenda limpa */}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#7F97B3]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#7FE0B5]" />
                Dia livre
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full border border-[#EAF2FB]/60 bg-[#143253]" />
                Hoje
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full border border-[#F2C98A]" />
                Deslize (recomeço com cuidado)
              </span>
            </div>
          </div>

          {/* Padrão semanal de vontade */}
          <div className="rounded-[28px] border border-[rgba(150,190,240,0.12)] bg-[#0E2540]/45 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-medium text-[#EAF2FB]">
                Em quais dias a vontade sobe?
              </h3>
              <span className="text-xs text-[#7F97B3]">Relato diário em 1 minuto</span>
            </div>
            <p className="mt-2 max-w-[56ch] text-sm text-[#9DB3CC]">
              A partir dos seus relatos, o app mostra os dias e horários mais sensíveis — e usa isso
              para avisar você <span className="text-[#EAF2FB]">antes da onda chegar</span>.
            </p>

            <div className="mt-6 grid grid-cols-7 items-end gap-2.5 sm:gap-4" role="img" aria-label="Exemplo de padrão semanal de vontade">
              {PADRAO_SEMANA.map((barra) => {
                const pico = barra.nivel >= 70;
                return (
                  <div key={barra.dia} className="flex flex-col items-center gap-2">
                    <div className="flex h-24 w-full items-end rounded-xl bg-[#030D19]/60 p-1">
                      <div
                        style={{ height: `${barra.nivel}%` }}
                        className={`w-full rounded-lg transition-all ${
                          pico ? 'bg-[#F2C98A]/85' : 'bg-[#6FD3E0]/55'
                        }`}
                      />
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#7F97B3]">
                      {barra.dia}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
