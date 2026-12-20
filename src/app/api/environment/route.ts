import { cookies } from "next/headers";
import { db } from "@/db";
import { environments } from "@/db/schema";
import { eq } from "drizzle-orm";
const limits = {
  flood: [0, 1],
  hour: [0, 12.42],
  fog: [0, 100],
  rain: [0, 80],
  silt: [0, 100],
  gain: [12, 20],
  limit: [0.6, 1.2],
};
async function ownerId() {
  const jar = await cookies(),
    v = jar.get("basin")?.value;
  return v && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v) ? v : null;
}
export async function GET() {
  const owner = await ownerId();
  const record = owner
    ? (
        await db
          .select()
          .from(environments)
          .where(eq(environments.owner, owner))
      )[0]
    : null;
  return Response.json(record?.settings ?? null, {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const values = await req.json().catch(() => null),
    settings: Record<string, number> = {};
  for (const [key, [low, high]] of Object.entries(limits)) {
    const v = values?.[key];
    if (
      !Number.isFinite(v) ||
      v < low ||
      v > high ||
      (key === "gain" && v !== 12 && v !== 20)
    )
      return new Response(null, { status: 400 });
    settings[key] = v;
  }
  const owner = (await ownerId()) ?? crypto.randomUUID();
  await db
    .insert(environments)
    .values({ owner, settings })
    .onConflictDoUpdate({ target: environments.owner, set: { settings } });
  (await cookies()).set("basin", owner, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 2592000,
    path: "/",
  });
  return Response.json({ saved: true });
}
