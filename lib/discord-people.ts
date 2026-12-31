import "server-only";

export type Person = { id: string; name: string; avatar: string };

/** The six on the crew page of the story, in the order they stand, left to right. */
const CREW = ["1446779861300674570", "565240656994238484", "929297205796417597", "1476806191450423440", "1465987692159569993", "1476689941252800676"];
const OWNER = "760729575789166652";

type DiscordUser = { id: string; username: string; global_name: string | null; avatar: string | null };

async function person(id: string, token: string): Promise<Person | null> {
  try {
    const res = await fetch(`https://discord.com/api/v10/users/${id}`, {
      headers: { Authorization: `Bot ${token}`, "User-Agent": "DiscordBot (https://discord.com, 1.0)" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`Discord profile ${id}: ${res.status}`);
      return null;
    }
    const user = (await res.json()) as DiscordUser;
    return {
      id,
      name: user.global_name || user.username,
      avatar: user.avatar
        ? `https://cdn.discordapp.com/avatars/${id}/${user.avatar}.webp?size=256`
        : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> BigInt(22)) % BigInt(6))}.png`,
    };
  } catch (error) {
    console.error(`Discord profile ${id}:`, error instanceof Error ? error.message : error);
    return null;
  }
}

/** Names and pictures from Discord, looked up again about once an hour. Anyone it can't get is null and is left out. */
export async function getCrew(): Promise<{ crew: (Person | null)[]; owner: Person | null }> {
  const token = process.env.DISCORD_BOT_TOKEN?.trim();
  if (!token) return { crew: [], owner: null };
  const [owner, ...crew] = await Promise.all([OWNER, ...CREW].map((id) => person(id, token)));
  return { crew, owner };
}
