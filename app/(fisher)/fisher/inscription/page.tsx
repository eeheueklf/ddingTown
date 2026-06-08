import { FisherInscriptionClient } from "@/features/(fisher)/fisher/inscription/ui/FisherInscriptionClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "해양 각인 세팅",
  description: "세이지 낚싯대 각인 레벨을 설정합니다.",
};

export default function FisherInscriptionPage() {
  return <FisherInscriptionClient />;
}
