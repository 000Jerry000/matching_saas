"use client";

import type { ComponentProps } from "react";
import { trackClick, type ClickType } from "@/lib/track";

/** <a> that records a 送客 click (tel / web / map) before following the link. */
export function TrackLink({
  shopId,
  type,
  onClick,
  ...props
}: ComponentProps<"a"> & { shopId: number; type: ClickType }) {
  const external = type !== "tel";
  return (
    <a
      {...props}
      {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
      onClick={(e) => {
        trackClick(shopId, type);
        onClick?.(e);
      }}
    />
  );
}
