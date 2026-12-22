import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const user = await getSession();
  return Response.json(
    { user },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
