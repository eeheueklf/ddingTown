import { FarmerInscriptionClient } from "@/features/(farmer)/farmer/inscription/ui/FarmerInscriptionClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "재배 각인 세팅",
  description: "세이지 괭이 각인 레벨을 설정합니다.",
};

export default function FarmerInscriptionPage() {
  return <FarmerInscriptionClient />;
}
