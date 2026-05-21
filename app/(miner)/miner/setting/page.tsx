import { MinerSettingClient } from "@/features/(miner)/miner/setting/ui/miner-setting-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "채광 전문가 세팅",
  description: "채광 스킬 레벨과 곡괭이 단계를 설정하고 투자 비용을 확인합니다.",
};

export default function MinerSettingPage() {
  return <MinerSettingClient />;
}
