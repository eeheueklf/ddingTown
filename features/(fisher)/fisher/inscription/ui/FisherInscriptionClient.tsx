"use client";


import { cdn } from '@/lib/utils/cdn'
import { InscriptionSettingLayout } from '@/shared/components/inscription-setting-layout';
import { FISHER_INSCRIPTION_ENGRAVING, FISHER_INSCRIPTION_META, SOUL_CONTRACT } from '@/lib/data/inscription';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';

export function FisherInscriptionClient() {
  return (
    <InscriptionSettingLayout
      job="fisher"
      storageKey={STORAGE_KEYS.FISHER_INSCRIPTION_CONFIG}
      soulContract={SOUL_CONTRACT.fisher}
      engraving={FISHER_INSCRIPTION_ENGRAVING}
      meta={FISHER_INSCRIPTION_META}
      title="해양 각인"
      themeColor="blue"
      headerImages={[
        cdn("/img/fisher/expert/skill_ocean_4.png"),
        cdn("/img/fisher/expert/skill_ocean_10.png"),
        cdn("/img/fisher/expert/skill_ocean_22.png"),
      ]}
    />
  );
}
