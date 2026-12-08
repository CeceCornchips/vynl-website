"use client";

import { useEffect } from "react";
import { rememberVisitSource } from "@/lib/visit-source";

/** Notes where the visitor came from when they land (see src/lib/visit-source.ts). */
export function VisitSourceTracker() {
  useEffect(() => {
    rememberVisitSource();
  }, []);
  return null;
}
