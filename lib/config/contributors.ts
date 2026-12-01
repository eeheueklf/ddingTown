export interface Contributor {
  name: string
  role: string
  type: string
  mcId?: string
}

export const CONTRIBUTORS: Contributor[] = [
  { name: "유경", role: "개발", type: "developer", mcId: "dbruddl" },
  { name: "Louui3E", role: "도움", type: "vice", mcId: "Louui3E" },
  { name: "팜캣", role: "해양 베타테스터", type: "ocean", mcId: "Farmcat_" },
  { name: "세링", role: "해양 베타테스터", type: "ocean", mcId: "Ring_o_o" },
  { name: "보노보노 (쿠아)", role: "해양 베타테스터", type: "ocean", mcId: "devil_qua" },
  { name: "파이", role: "해양 베타테스터", type: "ocean", mcId: "kenzo_carry" },
  { name: "르미애오", role: "해양 베타테스터", type: "ocean", mcId: "reuminem" },
  { name: "부시", role: "해양 피드백", type: "ocean-feedback", mcId: "busi0727" },
  { name: "해드림율", role: "해양 피드백", type: "ocean-feedback", mcId: "Sleepy_yul" },
  { name: "외계인", role: "해양 피드백", type: "ocean-feedback", mcId: "songsong3_3" },
  { name: "hm0501", role: "채광 피드백", type: "miner-feedback", mcId: "hm0501" },
  { name: "율파", role: "해양 피드백", type: "ocean-feedback", mcId: "YoolPha" },
  { name: "인형", role: "채광 피드백", type: "miner-feedback", mcId: "White_109" },
  { name: "시계", role: "채광 피드백", type: "miner-feedback", mcId: "kreans" },
  { name: "S1NU__", role: "해양 피드백", type: "ocean-feedback", mcId: "S1NU__" },
  { name: "안녕", role: "채광 피드백", type: "miner-feedback", mcId: "sangh3" },
  { name: "유히", role: "해양 피드백", type: "ocean-feedback", mcId: "yuhy__" },
  { name: "to_cho", role: "재배 피드백· 요리 시세 입력", type: "farmer-feedback", mcId: "to_cho" },
  { name: "등교", role: "재배 피드백· 요리 시세 입력", type: "farmer-feedback", mcId: "Deunggyo" },
  { name: "정현", role: "사냥 피드백", type: "hunter-feedback", mcId: "DotoriJueong" },
  { name: "다루", role: "해양 피드백", type: "ocean-feedback", mcId: "darururu" },
  { name: "작별", role: "공예품 시세 입력", type: "craft-price", mcId: "Helmish_" },
  { name: "Cherry_0_0_", role: "공예품 시세 입력", type: "craft-price", mcId: "Cherry_0_0_" },
  { name: "감쟈", role: "공예품 시세 입력", type: "craft-price", mcId: "_gamja18" },
]

export const CONTRIBUTOR_MAP = new Map(
  CONTRIBUTORS.filter(c => c.mcId).map(c => [c.mcId!.toLowerCase(), c])
)
