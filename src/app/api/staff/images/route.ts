import { route } from "@/lib/server/http";
import { saveImage } from "@/lib/server/images";
import { requireStaff } from "@/lib/server/session";
import { throttle } from "@/lib/server/throttle";

/** Takes one picture as the body of the request, to be put on a question. */
export const POST = route(async (request) => {
  const { c, org, staff } = await requireStaff();
  await throttle(c, `images:${staff.id}`, 400, 60);
  return Response.json({ image: await saveImage(c, org, staff, request) }, { status: 201 });
});
