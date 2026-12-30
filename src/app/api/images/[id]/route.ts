import { notFound, route } from "@/lib/server/http";
import { findStaff, findStudent } from "@/lib/server/session";

/** A question's picture, for the staff and students of the account it belongs to. */
export const GET = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  // One browser can be signed in both as a teacher and as a student, of different accounts.
  const people = (await Promise.all([findStaff(), findStudent()])).filter((person) => person !== null);
  const image = people.length
    ? await people[0].c.images.findOne({ id, orgId: { $in: people.map((person) => person.org.id) } })
    : null;
  if (!image) throw notFound("Picture not found.");
  return new Response(new Uint8Array(image.data.buffer), {
    headers: {
      "Content-Type": image.type,
      "Content-Length": String(image.bytes),
      "Cache-Control": "private, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
