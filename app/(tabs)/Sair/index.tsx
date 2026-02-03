import { router } from "expo-router";
import React, { useEffect } from "react";

import { setSession } from "../../../lib/authSession";

export default function SignOutScreen() {
  useEffect(() => {
    setSession(null);
    router.replace("/(public)/Login");
  }, []);

  return null;
}
