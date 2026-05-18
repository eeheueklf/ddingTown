"use client"

import { useState, useEffect } from "react"

export function StackInput({ value, onChange }: { value: number; onChange: (val: number) => void }) {
  const formatToStackString = (num: number) => {
    if (num === 0) return "";
    const sets = Math.floor(num / 64);
    const ones = num % 64;
    return `${sets}/${ones}`;
  };

  const [localVal, setLocalVal] = useState(formatToStackString(value));

  useEffect(() => {
    const parseValue = (text: string) => {
      if (text.includes("/")) {
        const [sets, ones] = text.split("/");
        return (parseInt(sets) || 0) * 64 + (parseInt(ones) || 0);
      }
      return parseInt(text) || 0;
    };
    if (parseValue(localVal) !== value) {
      setLocalVal(formatToStackString(value));
    }
  }, [value, localVal]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setLocalVal(text);
    if (text.includes("/")) {
      const [sets, ones] = text.split("/");
      onChange((parseInt(sets) || 0) * 64 + (parseInt(ones) || 0));
    } else {
      onChange(parseInt(text) || 0);
    }
  };

  const handleBlur = () => {
    setLocalVal(formatToStackString(value));
  };

  return (
    <input
      type="text"
      placeholder="0/0"
      className="w-full text-center text-sm p-1.5 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
      value={localVal}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
}
