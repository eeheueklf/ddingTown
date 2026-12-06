"use client";


import { cdn } from '@/lib/utils/cdn'
import { InscriptionSettingLayout } from '@/shared/components/inscription-setting-layout';
import { MINER_ENGRAVING, MINER_INSCRIPTION_META, SOUL_CONTRACT } from '@/lib/data/inscription';

export function MinerInscriptionClient() {
  return (
    <InscriptionSettingLayout
      job="miner"
      storageKey="ddingTown_miner_inscription"
      soulContract={SOUL_CONTRACT.miner}
      engraving={MINER_ENGRAVING}
      meta={MINER_INSCRIPTION_META}
      title="채광 각인"
      themeColor="zinc"
      headerImages={[
        cdn("/img/miner/expert/skill_mining_3.png"),
        cdn("/img/miner/expert/skill_mining_8.png"),
        cdn("/img/miner/expert/skill_mining_11.png"),
      ]}
    />
  );
}
