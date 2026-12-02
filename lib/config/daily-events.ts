import type { JobCategory } from "@/lib/config/menu"
import { cdn } from "@/lib/utils/cdn"

export interface DailyEvent {
  id: string
  label: string
  jobId: JobCategory
  image: string
  location?: string
  times: string[]
}

export const DAILY_RESET_HOUR = 0

export const DAILY_EVENTS: DailyEvent[] = [
  { id: "hunt-challenge", label: "사냥 챌린지", jobId: "hunter", image: cdn("/img/home/timer/hunt_challenge_changer.png"), location: "디스토피아", times: ["09:00", "21:00"] },
  { id: "fishing-contest", label: "낚시 대회", jobId: "fisher", image: cdn("/img/home/timer/aurora_piece.png"), location: "파라다이스", times: ["10:00", "22:00"] },
  { id: "limited-auction", label: "한정 경매", jobId: "home", image: cdn("/img/home/timer/apple_label.png"), times: ["22:30"] },
]
