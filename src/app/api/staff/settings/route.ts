import { flag, integer, readBody, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/session";
import type { SiteSettings } from "@/lib/types";

export const PUT = route(async (request) => {
  const { c, org } = await requireOwner();
  const body = await readBody(request);
  const settings: SiteSettings = {
    secondsPerQuestion: integer(body.secondsPerQuestion, "Seconds per question", 15, 300),
    warningLimit: integer(body.warningLimit, "Warning limit", 1, 10),
    autoSubmitOnWarnings: flag(body.autoSubmitOnWarnings, "Submit at the warning limit"),
    fullscreenRequired: flag(body.fullscreenRequired, "Require full screen"),
    shuffleOptions: flag(body.shuffleOptions, "Shuffle answer options"),
    showSolutions: flag(body.showSolutions, "Show solutions"),
    practiceEnabled: flag(body.practiceEnabled, "Practice exams"),
  };
  await c.organizations.updateOne({ id: org.id }, { $set: { settings } });
  return Response.json({ settings });
});
