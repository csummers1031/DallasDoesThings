import type { ReactNode } from "react";
import AdSlot from "./ads/AdSlot";

/**
 * Two-column content layout with the Zone B sticky right rail on desktop.
 * The rail collapses away entirely on mobile (Zone A/C/D cover mobile).
 */
export default function SidebarLayout({
  children,
  rail,
}: {
  children: ReactNode;
  rail?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-site gap-8 px-4 sm:px-6">
      <div className="min-w-0 flex-1">{children}</div>
      <aside
        className="hidden w-[300px] shrink-0 lg:block"
        aria-label="Sidebar"
      >
        <div className="sticky top-20 space-y-6">
          <AdSlot zone="B" />
          {rail}
        </div>
      </aside>
    </div>
  );
}
