import type { SiteSettings } from "@/lib/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  secondsPerQuestion: 72,
  warningLimit: 3,
  autoSubmitOnWarnings: true,
  fullscreenRequired: true,
  shuffleOptions: true,
  showSolutions: true,
  practiceEnabled: true,
};
