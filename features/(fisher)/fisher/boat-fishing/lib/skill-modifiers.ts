import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { FISHER_INSCRIPTION_ENGRAVING } from "@/lib/data/inscription";

export interface BoatFishingConfig {
  doubleCatch?: number;
  nightLegend?: number;
  fishPrice?: number;
  stormFisher?: number;
  keyFragment?: number;
  treasureHunter?: number;
}

export type InscriptionConfig = Record<string, number>;

export interface SkillModifiers {
  doubleCatch: number;
  nightLegend: number;
  fishPrice: number;
  stormFisher: number;
  keyFragment: number;
  treasureHunter: number;
  fishLuck: number;
}

function pct<T extends { effect: number }>(table: readonly T[], lv: number): number {
  if (!lv || lv <= 0) return 0;
  const idx = Math.min(lv, table.length) - 1;
  return (table[idx]?.effect ?? 0) / 100;
}

export function buildSkillModifiers(
  config: BoatFishingConfig | null | undefined,
  inscription?: InscriptionConfig | null,
): SkillModifiers {
  const c = config ?? {};
  const ins = inscription ?? {};
  return {
    doubleCatch: pct(FISHER_SKILL_DATA.DOUBLE_CATCH, c.doubleCatch ?? 0),
    nightLegend: pct(FISHER_SKILL_DATA.NIGHT_LEGEND, c.nightLegend ?? 0),
    fishPrice: pct(FISHER_SKILL_DATA.FISH_PRICE, c.fishPrice ?? 0),
    stormFisher: pct(FISHER_SKILL_DATA.STORM_FISHER, c.stormFisher ?? 0),
    keyFragment: pct(FISHER_SKILL_DATA.KEY_FRAGMENT, c.keyFragment ?? 0),
    treasureHunter: pct(FISHER_SKILL_DATA.TREASURE_HUNTER, c.treasureHunter ?? 0),
    fishLuck: pct(FISHER_INSCRIPTION_ENGRAVING.FISH_LUCK, ins.FISH_LUCK ?? 0),
  };
}

export const EMPTY_MODIFIERS: SkillModifiers = {
  doubleCatch: 0,
  nightLegend: 0,
  fishPrice: 0,
  stormFisher: 0,
  keyFragment: 0,
  treasureHunter: 0,
  fishLuck: 0,
};

export const SKILL_META = [
  { key: "doubleCatch", label: "일타쌍피", unit: "배수" },
  { key: "nightLegend", label: "달밤의 대어", unit: "전설(심해)" },
  { key: "fishPrice", label: "치솟는 생선값", unit: "판매가" },
  { key: "stormFisher", label: "폭풍의 낚시꾼", unit: "신화" },
  { key: "keyFragment", label: "낚싯줄에 걸린 비밀", unit: "열쇠" },
  { key: "treasureHunter", label: "보물 사냥꾼", unit: "상자" },
] as const;

export const INSCRIPTION_META = [
  { key: "FISH_LUCK", label: "낚시 행운", unit: "추가 어획" },
] as const;

export type SkillKey = (typeof SKILL_META)[number]["key"];
export type InscriptionKey = (typeof INSCRIPTION_META)[number]["key"];
