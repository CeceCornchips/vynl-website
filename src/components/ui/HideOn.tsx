"use client";

import { usePathname } from "next/navigation";

/**
 * Hides the site chrome (menu, footer) on pages that stand alone, like the
 * /free bio link page, so visitors there only see one thing to do.
 */
export function HideOn({ paths, children }: { paths: string[]; children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname && paths.includes(pathname)) return null;
  return <>{children}</>;
}
