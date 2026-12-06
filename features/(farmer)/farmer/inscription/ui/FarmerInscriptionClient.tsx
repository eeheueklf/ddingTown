"use client";


import { cdn } from '@/lib/utils/cdn'
import { InscriptionSettingLayout } from '@/shared/components/inscription-setting-layout';
import { FARMER_ENGRAVING, FARMER_INSCRIPTION_META, SOUL_CONTRACT } from '@/lib/data/inscription';

export function FarmerInscriptionClient() {
  return (
    <InscriptionSettingLayout
      job="farmer"
      storageKey="ddingTown_farmer_inscription"
      soulContract={SOUL_CONTRACT.farmer}
      engraving={FARMER_ENGRAVING}
      meta={FARMER_INSCRIPTION_META}
      title="재배 각인"
      themeColor="green"
      headerImages={[
        cdn("/img/farmer/expert/skill_cultivation_1.png"),
        cdn("/img/farmer/expert/skill_cultivation_9.png"),
        cdn("/img/farmer/expert/skill_cultivation_23.png"),
      ]}
    />
  );
}
