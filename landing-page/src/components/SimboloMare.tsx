import { useId } from 'react';

type SimboloMareProps = {
  size?: number;
  className?: string;
};

/**
 * Símbolo oficial do Maré: lua crescente (conquista) + onda (calma).
 * Extraído fielmente de src/components/Simbolo.tsx do app.
 */
export function SimboloMare({ size = 40, className }: SimboloMareProps) {
  const base = `mare${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const idAro = `${base}a`;
  const idAgua = `${base}w`;
  const idRecorte = `${base}c`;
  const idLua = `${base}m`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Símbolo do Maré: lua crescente sobre onda"
      className={className}
    >
      <defs>
        <linearGradient id={idAro} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9BE8F0" />
          <stop offset="1" stopColor="#8E9DF0" />
        </linearGradient>
        <linearGradient id={idAgua} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FD9E5" />
          <stop offset="1" stopColor="#5B6FD6" />
        </linearGradient>
        <clipPath id={idRecorte}>
          <circle cx="32" cy="32" r="24" />
        </clipPath>
        <mask id={idLua} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <rect width="64" height="64" fill="#fff" />
          <circle cx="44" cy="17.5" r="6.2" fill="#000" />
        </mask>
      </defs>
      <circle cx="32" cy="32" r="24" fill="none" stroke={`url(#${idAro})`} strokeWidth="2.4" />
      <g clipPath={`url(#${idRecorte})`}>
        <path d="M2 41 C11 35 19 35 27 40 S43 46 51 40 S60 35 64 37 V64 H2Z" fill={`url(#${idAgua})`} />
        <path
          d="M2 48 C11 43 19 43 27 47 S43 52 51 47 S60 43 64 44"
          fill="none"
          stroke="#071526"
          strokeOpacity={0.35}
          strokeWidth="1.6"
        />
      </g>
      <circle cx="40" cy="20.5" r="6.6" fill="#F2C98A" mask={`url(#${idLua})`} />
    </svg>
  );
}
