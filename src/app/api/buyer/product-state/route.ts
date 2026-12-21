import { getSession } from "../../../../lib/auth/session";
import { getBuyerProductState } from "../../../../lib/queries/buyer";
import { buyerProductStateSchema } from "../../../../lib/validation/buyer";

export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store, max-age=0" };
const signedOutState = {
  user: null,
  wishlisted: false,
  canReview: false,
  existingReview: null,
};

export async function GET(request: Request): Promise<Response> {
  const parsed = buyerProductStateSchema.safeParse({
    productId: new URL(request.url).searchParams.get("productId"),
  });
  if (!parsed.success) {
    return Response.json(
      { error: "A valid productId is required." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const sessionUser = await getSession();
  if (!sessionUser) {
    return Response.json(signedOutState, { headers: noStoreHeaders });
  }

  if (sessionUser.role !== "BUYER") {
    return Response.json(
      {
        user: { role: sessionUser.role },
        wishlisted: false,
        canReview: false,
        existingReview: null,
      },
      { headers: noStoreHeaders },
    );
  }

  const productState = await getBuyerProductState(sessionUser.id, parsed.data.productId);
  return Response.json(
    { user: { role: sessionUser.role }, ...productState },
    { headers: noStoreHeaders },
  );
}
