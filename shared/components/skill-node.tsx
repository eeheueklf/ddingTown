"use client";

export interface SkillNodeTheme {
  activeRing: string;
  inactiveRing: string;
  activeBadge: string;
  selectedRing: string;
}

export const FARMER_NODE_THEME: SkillNodeTheme = {
  activeRing: 'ring-green-400/90 shadow-[0_0_4px_rgba(74,222,128,0.5)]',
  inactiveRing: 'ring-green-400/20',
  activeBadge: 'bg-green-600 border-green-400 text-white',
  selectedRing: 'ring-green-400/80 scale-105 border-green-500 bg-green-950/40 shadow-[0_0_15px_rgba(34,197,94,0.5),inset_0_1.5px_3px_rgba(0,0,0,0.6)] ring-2 ring-green-500/20',
};

export const FISHER_NODE_THEME: SkillNodeTheme = {
  activeRing: 'ring-blue-400/90 shadow-[0_0_4px_rgba(59,130,246,0.5)]',
  inactiveRing: 'ring-blue-400/20',
  activeBadge: 'bg-blue-600 border-blue-400 text-white',
  selectedRing: 'ring-blue-400/80 scale-105 border-blue-500 bg-blue-950/40 shadow-[0_0_15px_rgba(59,130,246,0.5),inset_0_1.5px_3px_rgba(0,0,0,0.6)] ring-2 ring-blue-500/20',
};

export const MINER_NODE_THEME: SkillNodeTheme = {
  activeRing: 'ring-amber-400/90 shadow-[0_0_4px_rgba(251,191,36,0.5)]',
  inactiveRing: 'ring-amber-400/20',
  activeBadge: 'bg-orange-600 border-orange-400 text-white',
  selectedRing: 'ring-amber-400/80 scale-105 border-amber-500 bg-amber-950/40 shadow-[0_0_15px_rgba(245,158,11,0.5),inset_0_1.5px_3px_rgba(0,0,0,0.6)] ring-2 ring-amber-500/20',
};

export const HUNTER_NODE_THEME: SkillNodeTheme = {
  activeRing: 'ring-rose-400/90 shadow-[0_0_4px_rgba(251,113,133,0.5)]',
  inactiveRing: 'ring-rose-400/20',
  activeBadge: 'bg-rose-600 border-rose-400 text-white',
  selectedRing: 'ring-rose-400/80 scale-105 border-rose-500 bg-rose-950/40 shadow-[0_0_15px_rgba(244,63,94,0.5),inset_0_1.5px_3px_rgba(0,0,0,0.6)] ring-2 ring-rose-500/20',
};

interface SkillNodeProps {
  name: string;
  imgSrc: string;
  level: number;
  max: number;
  selected: boolean;
  dimmed: boolean;
  theme: SkillNodeTheme;
  width: number;
  height: number;
  onClick?: () => void;
}

export function SkillNode({ name, imgSrc, level, max, selected, dimmed, theme, width, height, onClick }: SkillNodeProps) {
  const active = level > 0;
  const maxed = level >= max;

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`relative flex flex-col items-center justify-center transition-all duration-300 focus:outline-none select-none group ${dimmed && !selected ? 'opacity-25' : ''} ${!onClick ? 'cursor-default' : ''}`}
      style={{ width, height }}
    >
      <div className="relative flex items-center justify-center transition-all duration-300">
        <img
          src={imgSrc}
          alt={name}
          className={`w-9 h-9 object-contain [image-rendering:pixelated] transition-transform duration-300 group-hover:scale-110 rounded-sm ring-2
            ${selected
              ? theme.selectedRing
              : active
                ? theme.activeRing
                : theme.inactiveRing
            }
            ${!active && !selected ? 'opacity-40 grayscale-[15%]' : ''}`}
        />
        <span
          className={`
            absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[8px] font-black border leading-none shadow-xs font-mono
            ${maxed
              ? 'bg-amber-400 border-amber-300 text-amber-950'
              : active
                ? theme.activeBadge
                : 'bg-zinc-800 border-zinc-700 text-zinc-400'
            }
          `}
        >
          {maxed ? 'MAX' : level}
        </span>
      </div>
      <span
        className={`
          text-[9px] mt-1 truncate max-w-full px-0.5 text-center transition-colors duration-200 leading-tight drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.95)]
          ${selected
            ? 'text-rose-300 font-black'
            : active
              ? 'text-white font-extrabold'
              : 'text-slate-200/80 font-bold'
          }
        `}
      >
        {name}
      </span>
    </button>
  );
}
