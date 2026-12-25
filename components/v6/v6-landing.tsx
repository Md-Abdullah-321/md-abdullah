"use client";

import { useEffect } from "react";
import { V6_MARKUP } from "@/lib/v6/markup";
import { initV6Home } from "@/lib/v6/init";

/**
 * Renders the approved v6 landing markup and boots its scroll,
 * voice, survey, and modal interactions after mount.
 */
export function V6Landing() {
  useEffect(() => initV6Home(), []);

  return (
    <div
      className="v6-home"
      dangerouslySetInnerHTML={{ __html: V6_MARKUP }}
    />
  );
}
