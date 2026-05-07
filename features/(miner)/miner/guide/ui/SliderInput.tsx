"use client";

import React from 'react';

const ROMAN = [
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
] as const;

function toRoman(n: number): string {
  if (n === 0) return '0';
  let result = '';
  for (const [val, sym] of ROMAN) {
    while (n >= val) { result += sym; n -= val; }
  }
  return result;
}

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
