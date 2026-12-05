import React from "react";
import { cn } from "@/lib/utils";
import {
  BANNER_SIZES,
  buildBannerDocument,
  type BannerPlacement,
} from "../utils/bannerTags";

interface BannerSlotProps {
  placement: BannerPlacement;
  tag?: string;
  className?: string;
}

// The tag runs in a sandboxed iframe without allow-same-origin, so ad code
// gets an opaque origin: it cannot read this page, its cookies or storage,
// and it cannot navigate the page away (no allow-top-navigation). Popups are
// allowed so ad clicks can open the advertiser in a new tab. A popup keeps a
// window.opener link to this page; the Cross-Origin-Opener-Policy header on
// /download/* (static/_headers) cuts it. Add that header to any other path
// that renders a BannerSlot.
const SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox";

function BannerSlot({ placement, tag, className }: BannerSlotProps) {
  if (!tag) {
    return null;
  }

  const { width, height } = BANNER_SIZES[placement];

  return (
    <div
      data-banner-placement={placement}
      className={cn(
        "overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 p-2 sm:p-4",
        className,
      )}
    >
      <p
        aria-hidden="true"
        className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500"
      >
        Advertisement
      </p>
      <iframe
        title="Advertisement"
        srcDoc={buildBannerDocument(tag)}
        sandbox={SANDBOX}
        width={width}
        height={height}
        loading="lazy"
        scrolling="no"
        className="mx-auto block max-w-full border-0"
        style={{ height }}
      />
    </div>
  );
}

export { BannerSlot };
