import { MinerInfoClient } from "@/features/(miner)/miner/info/ui/miner-info-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "제작 정보",
  description: "채광물 가공 시설 및 도구 제작 시설의 제작 레시피를 확인합니다.",
};

export default function MinerInfoPage() {
  return <MinerInfoClient />;
}
