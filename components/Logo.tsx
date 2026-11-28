/** Marca de Bountylance: un cupón recortable con el botón de reproducir de un clip. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0 drop-shadow-[3px_3px_0_#1b1033]">
      <path
        d="M8 5h24a5 5 0 0 1 5 5v6a4 4 0 0 0 0 8v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-6a4 4 0 0 0 0-8v-6a5 5 0 0 1 5-5Z"
        fill="#ffd60a"
        stroke="#1b1033"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M16.5 13.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8a1 1 0 0 0-1.52.85Z" fill="#1b1033" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="hidden font-display text-2xl font-extrabold tracking-tight min-[480px]:inline">
        Bounty<span className="text-pink">lance</span>
      </span>
    </span>
  );
}
