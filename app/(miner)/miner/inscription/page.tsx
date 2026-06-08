import { MinerInscriptionClient } from "@/features/(miner)/miner/inscription/ui/MinerInscriptionClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "채광 각인 세팅",
  description: "세이지 곡괭이 각인 레벨을 설정합니다.",
};

export default function MinerInscriptionPage() {
  return <MinerInscriptionClient />;
}
