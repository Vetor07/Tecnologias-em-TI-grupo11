import { markHasLoggedOnce } from "../utils/onboarding";

export function afterSuccessfulLogin() {
  markHasLoggedOnce();
}
