import React, { useState } from "react";
import OnboardingFlow from "./OnboardingFlow";
import { isOnboardingDone, markOnboardingDone } from "@/lib/onboarding";

// Affiche l'onboarding uniquement à la toute première ouverture de l'application
export default function OnboardingGate() {
  const [show, setShow] = useState(() => !isOnboardingDone());
  if (!show) return null;

  const finish = () => {
    markOnboardingDone();
    setShow(false);
  };

  return <OnboardingFlow onFinish={finish} />;
}