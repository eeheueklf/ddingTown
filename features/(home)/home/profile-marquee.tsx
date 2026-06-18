import { createBrowserClient } from "@supabase/ssr"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"

const JOB_BORDER: Record<string, string> = {
  miner:  "border-amber-400/60",
  farmer: "border-green-400/60",
  fisher: "border-blue-500/60",
  hunter: "border-rose-400/60",
}

export const revalidate = 60; // Revalidate cache and reshuffle every 60 seconds

async function fetchProfiles() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data } = await supabase
    .from("profiles")
    .select("id, minecraft_id, primary_job")
    .eq("is_profile_public", true)
    .not("minecraft_id", "is", null)
    .limit(40)
  return (data ?? []) as { id: string; minecraft_id: string; primary_job: string | null }[]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export async function ProfileMarquee() {
  const rawProfiles = await fetchProfiles()
  if (rawProfiles.length < 5) return null

  // Shuffle on the server side
  const profiles = shuffle(rawProfiles)
  const items = [...profiles, ...profiles]
  const duration = `${Math.max(20, profiles.length * 3)}s`

  return (
    <div className="relative w-full max-w-full rounded-lg border border-border/40 bg-card/40 py-2" style={{ overflow: 'clip' }}>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-card/80 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-card/80 to-transparent" />

      <div
        className="flex gap-2 w-max"
        style={{ animation: `marquee ${duration} linear infinite` }}
      >
        {items.map((p, i) => (
          <MinecraftProfile
            key={i}
            avatarId={p.minecraft_id}
            id={p.id}
            className={`w-8 h-8 rounded-sm ${p.primary_job ? JOB_BORDER[p.primary_job] : "border-border/40"}`}
          />
        ))}
      </div>
    </div>
  )
}
