"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface Props {
  client: string;
  slot: string;
  format?: string;
  style?: React.CSSProperties;
  responsive?: boolean;
}

/** Live AdSense <ins> unit; pushed once on mount. */
export default function AdSenseUnit({
  client,
  slot,
  format = "auto",
  style,
  responsive = true,
}: Props) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script blocked or not yet loaded; the reserved space remains.
    }
  }, []);

  return (
    <ins
      className="adsbygoogle block"
      style={style ?? { display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive ? "true" : "false"}
    />
  );
}
