import { useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
import { SimboloMare } from './SimboloMare';
import { DOWNLOAD_URL, GITHUB_URL } from '../data/mareContent';

const NAV_LINKS = [
  { label: 'Por que Maré', href: '#filosofia' },
  { label: 'Fissura agora', href: '#fissura' },
  { label: 'Recursos', href: '#recursos' },
  { label: 'Privacidade', href: '#privacidade' },
  { label: 'Evidência', href: '#evidencia' },
];

export function Navbar() {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(150,190,240,0.1)] bg-[#071526]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-3.5 sm:px-8">
        <a
          href="#topo"
          className="flex items-center gap-2.5 text-[#EAF2FB] transition-opacity hover:opacity-90"
        >
          <SimboloMare size={34} />
          <span className="font-[family-name:var(--font-display)] text-xl tracking-tight">
            Maré
          </span>
        </a>

        <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-[#9DB3CC] transition-colors hover:text-[#EAF2FB]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(150,190,240,0.2)] bg-[#0E2540]/70 px-4 py-2 text-sm font-medium text-[#EAF2FB] transition-all hover:border-[#6FD3E0]/50 hover:bg-[#143253] active:scale-[0.98]"
          >
            <span>Código aberto</span>
            <ArrowUpRight size={15} weight="bold" className="text-[#6FD3E0]" />
          </a>
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6FD3E0] px-4 py-2 text-sm font-semibold text-[#052033] transition-all hover:brightness-105 active:scale-[0.98]"
          >
            <span>Baixar APK</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuAberto((v) => !v)}
          aria-expanded={menuAberto}
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(150,190,240,0.16)] bg-[#0E2540]/80 text-[#EAF2FB] transition-colors hover:border-[#6FD3E0]/40 md:hidden"
        >
          {menuAberto ? <X size={20} /> : <List size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {menuAberto && (
          <m.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            aria-label="Navegação móvel"
            className="border-t border-[rgba(150,190,240,0.1)] bg-[#071526]/95 px-5 py-5 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuAberto(false)}
                  className="rounded-xl px-3 py-2.5 text-base text-[#EAF2FB] transition-colors hover:bg-[#0E2540]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={DOWNLOAD_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuAberto(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#6FD3E0] px-5 py-3 text-sm font-semibold text-[#052033] transition-transform active:scale-[0.98]"
              >
                <span>Baixar para Android (APK)</span>
                <ArrowUpRight size={16} weight="bold" />
              </a>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuAberto(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(150,190,240,0.2)] px-5 py-3 text-sm font-medium text-[#EAF2FB] transition-transform active:scale-[0.98]"
              >
                <span>Ver código no GitHub</span>
                <ArrowUpRight size={16} weight="bold" className="text-[#6FD3E0]" />
              </a>
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
