// État de complétion de l'onboarding, mémorisé sur l'appareil
const KEY = "boa_onboarding_done_v1";

export const isOnboardingDone = () => localStorage.getItem(KEY) === "1";

export const markOnboardingDone = () => localStorage.setItem(KEY, "1");