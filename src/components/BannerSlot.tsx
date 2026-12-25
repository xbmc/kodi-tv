import React, { useEffect, useRef, useState } from "react";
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

// Chromium loads display:none iframes eagerly, so a slot hidden at this
// breakpoint would still run ad code and count unseen impressions. The tag is
// only written into the iframe while the slot is rendered (has client rects).
function isRendered(element: Element) {
  return element.getClientRects().length > 0;
}

function BannerSlot({ placement, tag, className }: BannerSlotProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [bannerDocument, setBannerDocument] = useState<string>();

  useEffect(() => {
    const slot = slotRef.current;
    if (!tag || !slot) {
      return undefined;
    }

    // Load the tag while the slot is rendered and unload it when a resize
    // hides it, so a slot that crosses a breakpoint stops running ad code.
    const sync = () => {
      setBannerDocument(isRendered(slot) ? buildBannerDocument(tag) : undefined);
    };

    const frame = window.requestAnimationFrame(sync);
    window.addEventListener("resize", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", sync);
    };
  }, [tag]);

  if (!tag) {
    return null;
  }

  const { width, height } = BANNER_SIZES[placement];

  // Below sm the slot bleeds into the page card's p-6 so a 300px creative
  // fits a 320px viewport.
  return (
    <div
      ref={slotRef}
      data-banner-placement={placement}
      className={cn(
        "-mx-6 overflow-hidden border-y border-dashed border-gray-300 bg-gray-50 py-2 sm:mx-0 sm:rounded-lg sm:border sm:p-4",
        className,
      )}
    >
      <p
        aria-hidden="true"
        className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500"
      >
        Advertisement
      </p>
      {/* The iframe is mounted only while the slot is rendered and dropped
          when it is hidden. Toggling srcdoc on one frame would navigate it
          and could add entries to the tab's Back history. The placeholder
          keeps the slot's height so the page does not shift. */}
      {bannerDocument ? (
        <iframe
          title="Advertisement"
          srcDoc={bannerDocument}
          sandbox={SANDBOX}
          width={width}
          height={height}
          loading="lazy"
          scrolling="no"
          className="mx-auto block max-w-full border-0"
          style={{ height }}
        />
      ) : (
        <div
          data-banner-placeholder
          className="mx-auto max-w-full"
          style={{ width, height }}
        />
      )}
    </div>
  );
}

export { BannerSlot };
