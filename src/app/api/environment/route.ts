import { cookies } from "next/headers";
import { getDb } from "@/db";
import { environments } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const limits = {
  flood: [0, 1],
  hour: [0, 12.42],
  fog: [0, 100],
  rain: [0, 80],
  silt: [0, 100],
  gain: [12, 20],
  limit: [0.6, 1.2],
};
const noStore = { "Cache-Control": "no-store" };
async function ownerId() {
  const jar = await cookies(),
    v = jar.get("basin")?.value;
  return v && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v) ? v : null;
}
export async function GET() {
  try {
    const owner = await ownerId();
    const record = owner
      ? (
          await getDb()
            .select()
            .from(environments)
            .where(eq(environments.owner, owner))
        )[0]
      : null;
    return Response.json(record?.settings ?? null, { headers: noStore });
  } catch {
    // No database configured (or unreachable): report "no saved environment"
    // instead of failing the request.
    return Response.json(null, { status: 503, headers: noStore });
  }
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
  try {
    const owner = (await ownerId()) ?? crypto.randomUUID();
    await getDb()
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
  } catch {
    return Response.json({ saved: false }, { status: 503, headers: noStore });
  }
}
