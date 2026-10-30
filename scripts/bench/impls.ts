import { calculateSeafoodProfit as after } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { calculateSeafoodProfit as before } from "./baseline/calculate-seafood-profit";

export const IMPLS = { before, after } as const;
