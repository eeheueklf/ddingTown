"use client"

import { useState, useEffect } from "react"

const PIECES_PER_SET = 64;
const SETS_PER_BOX = 54;

const parseValue = (text: string) => {
  if (!text.includes("/")) return parseInt(text) || 0;
  const parts = text.split("/");
  if (parts.length >= 3) {
    const [boxes, sets, ones] = parts;
    return (
      (parseInt(boxes) || 0) * SETS_PER_BOX * PIECES_PER_SET +
      (parseInt(sets) || 0) * PIECES_PER_SET +
      (parseInt(ones) || 0)
    );
  }
  const [sets, ones] = parts;
  return (parseInt(sets) || 0) * PIECES_PER_SET + (parseInt(ones) || 0);
};

export function StackInput({ value, onChange }: { value: number; onChange: (val: number) => void }) {
  const formatToStackString = (num: number) => {
    if (num === 0) return "";
    const sets = Math.floor(num / PIECES_PER_SET);
    const ones = num % PIECES_PER_SET;
    return `${sets}/${ones}`;
  };

  const [localVal, setLocalVal] = useState(formatToStackString(value));

  useEffect(() => {
    if (parseValue(localVal) !== value) {
      setLocalVal(formatToStackString(value));
    }
  }, [value, localVal]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setLocalVal(text);
    onChange(parseValue(text));
  };

  const handleBlur = () => {
    setLocalVal(formatToStackString(value));
  };

  return (
    <input
      type="text"
      placeholder="0/0"
      className="w-full text-center text-sm p-1.5 pointer-coarse:px-0.5 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
      value={localVal}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
}
