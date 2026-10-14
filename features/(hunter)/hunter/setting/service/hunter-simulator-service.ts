import { HUNTER_SKILL_DATA } from "@/lib/data/hunter_info";

export interface HunterConfig {
  huntStudy: number;
  comboMax: number;
  soulPrice: number;
  beastHeart: number;
  comboTime: number;
  soulCraftTime: number;
  lootDrop: number;
  speedBuff: number;
  comboLoot: number;
  soulDrop: number;
  soulCraftSlot: number;
  predatorSpawn: number;
  engraveSuccess: number;
  capturePrice: number;
  trapSuccess: number;
  delicateHandling: number;
  paymentTime: number;
  wraithPrice: number;
  instaKill: number;
  beastStock: number;
  bountyHunter: number;
  craftsmanDignity: number;
  oneTouchSand: number;
  giftReady: number;
}

export function calculateHunterSimulation(params: HunterConfig) {
  const skillEntries: [number, { lv: number; point: number; gold: number; stone: number; effect: number }[]][] = [
    [params.huntStudy, HUNTER_SKILL_DATA.HUNT_STUDY],
    [params.comboMax, HUNTER_SKILL_DATA.COMBO_MAX],
    [params.soulPrice, HUNTER_SKILL_DATA.SOUL_PRICE],
    [params.beastHeart, HUNTER_SKILL_DATA.BEAST_HEART],
    [params.comboTime, HUNTER_SKILL_DATA.COMBO_TIME],
    [params.soulCraftTime, HUNTER_SKILL_DATA.SOUL_CRAFT_TIME],
    [params.lootDrop, HUNTER_SKILL_DATA.LOOT_DROP],
    [params.speedBuff, HUNTER_SKILL_DATA.SPEED_BUFF],
    [params.comboLoot, HUNTER_SKILL_DATA.COMBO_LOOT],
    [params.soulDrop, HUNTER_SKILL_DATA.SOUL_DROP],
    [params.soulCraftSlot, HUNTER_SKILL_DATA.SOUL_CRAFT_SLOT],
    [params.predatorSpawn, HUNTER_SKILL_DATA.PREDATOR_SPAWN],
    [params.engraveSuccess, HUNTER_SKILL_DATA.ENGRAVE_SUCCESS],
    [params.capturePrice, HUNTER_SKILL_DATA.CAPTURE_PRICE],
    [params.trapSuccess, HUNTER_SKILL_DATA.TRAP_SUCCESS],
    [params.delicateHandling, HUNTER_SKILL_DATA.DELICATE_HANDLING],
    [params.paymentTime, HUNTER_SKILL_DATA.PAYMENT_TIME],
    [params.wraithPrice, HUNTER_SKILL_DATA.WRAITH_PRICE],
    [params.instaKill, HUNTER_SKILL_DATA.INSTA_KILL],
    [params.beastStock, HUNTER_SKILL_DATA.BEAST_STOCK],
    [params.bountyHunter, HUNTER_SKILL_DATA.BOUNTY_HUNTER],
    [params.craftsmanDignity, HUNTER_SKILL_DATA.CRAFTSMAN_DIGNITY],
    [params.oneTouchSand, HUNTER_SKILL_DATA.ONE_TOUCH_SAND],
    [params.giftReady, HUNTER_SKILL_DATA.GIFT_READY],
  ];

  let totalSkillGold = 0;
  let totalSkillStone = 0;
  let totalSkillPoint = 0;

  for (const [level, data] of skillEntries) {
    for (let i = 0; i < level; i++) {
      totalSkillGold += data[i].gold;
      totalSkillStone += data[i].stone;
      totalSkillPoint += data[i].point;
    }
  }

  return { totalSkillGold, totalSkillStone, totalSkillPoint };
}
