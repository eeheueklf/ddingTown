import { toRoman } from '@/lib/utils/format';
import React from 'react';

interface SliderInputProps {
  label: string;
  value: number;
  setter: (v: number) => void;
  max: number;
  icon: React.ReactNode;
  roman?: boolean;
}

export function SliderInput({ label, value, setter, max, icon, roman = false }: SliderInputProps) {
  const display = roman ? toRoman(value) : value;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {icon}
          <span>{label}</span>
        </div>
        <span className="text-xs font-bold bg-muted text-foreground px-2 py-0.5 rounded-md font-mono">
          {roman ? ( 
            <> {display} (Lv. {value}) </>
          ) : (
            'Lv. ' + display
          )}

        </span>
      </div>
      <input
        type="range" min="0" max={max} value={value}
        onChange={(e) => setter(Number(e.target.value))}
        className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-border"
      />
      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
        <span>0</span>
        <span>Max {max}</span>
      </div>
    </div>
  );
}
