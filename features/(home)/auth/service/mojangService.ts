const MOJANG_LOOKUP = "https://api.mojang.com/users/profiles/minecraft";

export async function fetchMinecraftUuidByName(
  name: string
): Promise<{ id: string; name: string } | null> {
  const trimmed = name.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(trimmed)) return null;

  const res = await fetch(`${MOJANG_LOOKUP}/${trimmed}`, {
    next: { revalidate: 86400 },
  });
  if (res.status === 204 || res.status === 404) return null;
  if (!res.ok) throw new Error(`Mojang lookup failed: ${res.status}`);

  const data = (await res.json()) as { id: string; name: string };
  return { id: data.id, name: data.name };
}
