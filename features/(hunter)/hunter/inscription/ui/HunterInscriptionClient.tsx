"use client";


import { cdn } from '@/lib/utils/cdn'
import { InscriptionSettingLayout } from '@/shared/components/inscription-setting-layout';
import { HUNTER_ENGRAVING, HUNTER_INSCRIPTION_META, SOUL_CONTRACT } from '@/lib/data/inscription';

export function HunterInscriptionClient() {
  return (
    <InscriptionSettingLayout
      job="hunter"
      storageKey="ddingTown_hunter_inscription"
      soulContract={SOUL_CONTRACT.hunter}
      engraving={HUNTER_ENGRAVING}
      meta={HUNTER_INSCRIPTION_META}
      title="사냥 각인"
      themeColor="rose"
      headerImages={[
        cdn("/img/hunter/expert/skill_hunting_3.png"),
        cdn("/img/hunter/expert/skill_hunting_12.png"),
        cdn("/img/hunter/expert/skill_hunting_13.png"),
      ]}
    />
  );
}
