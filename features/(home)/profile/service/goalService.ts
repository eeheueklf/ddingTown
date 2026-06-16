import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type GoalRow = {
  id: string
  title: string
  gold: number | null
  done_at: string | null
}

export async function getMyGoals(): Promise<GoalRow[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('id, title, gold, done_at')
    .order('position', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getPublicGoals(profileId: string): Promise<GoalRow[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('id, title, gold, done_at')
    .eq('profile_id', profileId)
    .order('position', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function saveGoals(
  profileId: string,
  goals: GoalRow[],
  deletedIds: string[]
): Promise<void> {
  const newGoals = goals
    .filter(g => g.id.startsWith('tmp_') && g.title.trim())
    .map(g => ({ profile_id: profileId, title: g.title.trim(), gold: g.gold, done_at: g.done_at }))

  const existingGoals = goals
    .filter(g => !g.id.startsWith('tmp_') && g.title.trim())

  await Promise.all([
    ...deletedIds.map(id => supabase.from('goals').delete().eq('id', id)),
    ...(newGoals.length > 0 ? [supabase.from('goals').insert(newGoals)] : []),
    ...existingGoals.map(g =>
      supabase.from('goals').update({ title: g.title.trim(), gold: g.gold }).eq('id', g.id)
    ),
  ])
}

export async function toggleGoalDone(id: string, done: boolean): Promise<void> {
  const { error } = await supabase
    .from('goals')
    .update({ done_at: done ? new Date().toISOString() : null })
    .eq('id', id)
  if (error) throw error
}
