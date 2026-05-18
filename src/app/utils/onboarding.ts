export const ONBOARDING_KEYS = {
  HAS_LOGGED_ONCE: "onboarding.hasLoggedOnce",
} as const;

export function markHasLoggedOnce() {
  localStorage.setItem(ONBOARDING_KEYS.HAS_LOGGED_ONCE, "1");
}

export function hasLoggedOnce(): boolean {
  return localStorage.getItem(ONBOARDING_KEYS.HAS_LOGGED_ONCE) === "1";
}
