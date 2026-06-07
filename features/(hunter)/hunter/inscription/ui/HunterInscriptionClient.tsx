"use client";

import { InscriptionSettingLayout } from '@/shared/components/inscription-setting-layout';
import { HUNTER_ENGRAVING, HUNTER_INSCRIPTION_META, SOUL_CONTRACT } from '@/lib/data/inscription';

export function HunterInscriptionClient() {
  return (
    <InscriptionSettingLayout
      storageKey="ddingTown_hunter_inscription"
      soulContract={SOUL_CONTRACT.hunter}
      engraving={HUNTER_ENGRAVING}
      meta={HUNTER_INSCRIPTION_META}
      title="사냥 각인"
      themeColor="rose"
      headerImages={[
        "/img/hunter/expert/skill_hunting_3.png",
        "/img/hunter/expert/skill_hunting_12.png",
        "/img/hunter/expert/skill_hunting_13.png",
      ]}
    />
  );
}
