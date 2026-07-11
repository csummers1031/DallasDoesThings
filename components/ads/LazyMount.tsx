"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Mounts children only when the container approaches the viewport
 * (IntersectionObserver, 600px rootMargin). Used for below-the-fold Zone C
 * units so they can never affect LCP. The wrapper reserves min-height to
 * prevent layout shift when the ad mounts.
 */
export default function LazyMount({
  children,
  minHeight = 250,
}: {
  children: ReactNode;
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ minHeight }}>
      {visible ? children : null}
    </div>
  );
}
