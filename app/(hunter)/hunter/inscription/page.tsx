import { HunterInscriptionClient } from "@/features/(hunter)/hunter/inscription/ui/HunterInscriptionClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "사냥 각인 세팅",
  description: "세이지 대검 각인 레벨을 설정합니다.",
};

export default function HunterInscriptionPage() {
  return <HunterInscriptionClient />;
}
