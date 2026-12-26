"use client";

import { useEffect, useLayoutEffect } from "react";
import { V6_MARKUP } from "@/lib/v6/markup";
import { initV6Home } from "@/lib/v6/init";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Renders the approved v6 landing markup and boots its scroll,
 * voice, survey, and modal interactions before the first paint when possible.
 */
export function V6Landing() {
  useIsoLayoutEffect(() => initV6Home(), []);

  return (
    <div
      className="v6-home"
      dangerouslySetInnerHTML={{ __html: V6_MARKUP }}
    />
  );
}
