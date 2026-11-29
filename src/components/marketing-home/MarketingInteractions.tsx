"use client";

import { useEffect, useRef } from "react";
import { initMarketingHome } from "./interactions";

export function MarketingInteractions() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = marker.current?.parentElement;
    if (!root) return;
    return initMarketingHome(root);
  }, []);

  return <span ref={marker} hidden />;
}
