import React, { useEffect, useState } from "react";
import OnboardingFlow from "./OnboardingFlow";
import { isOnboardingDone, markOnboardingDone } from "@/lib/onboarding";

// L'onboarding est réservé aux téléphones : masqué sur tablette et ordinateur
const MOBILE_QUERY = "(max-width: 639px)";

const isMobile = () => typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches;

export default function OnboardingGate() {
  const [show, setShow] = useState(() => isMobile() && !isOnboardingDone());

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const onChange = () => { if (!mql.matches) setShow(false); };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  if (!show) return null;

  const finish = () => {
    markOnboardingDone();
    setShow(false);
  };

  return <OnboardingFlow onFinish={finish} />;
}