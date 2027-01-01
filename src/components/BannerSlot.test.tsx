import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BannerSlot } from "./BannerSlot";
import { buildBannerDocument, getBannerTags } from "../utils/bannerTags";

const TAG =
  '<a href="https://ads.example.com"><img src="https://ads.example.com/b.png" alt=""></a>';

function mockRendered(rendered: boolean) {
  return vi
    .spyOn(Element.prototype, "getClientRects")
    .mockReturnValue({ length: rendered ? 1 : 0 } as DOMRectList);
}

describe("BannerSlot", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders nothing without a tag", () => {
    const { container } = render(<BannerSlot placement="inline" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the tag in a sandboxed iframe sized for the placement", async () => {
    mockRendered(true);
    render(<BannerSlot placement="leaderboard" tag={TAG} />);

    const frame = await screen.findByTitle("Advertisement");
    expect(frame.tagName).toBe("IFRAME");
    expect(frame).toHaveAttribute("width", "728");
    expect(frame).toHaveAttribute("height", "90");
    expect(frame.getAttribute("srcdoc")).toContain(TAG);
  });

  it("mounts the iframe only while the slot is rendered", async () => {
    const rects = mockRendered(false);
    const { container } = render(<BannerSlot placement="sidebar" tag={TAG} />);

    await waitFor(() => expect(rects).toHaveBeenCalled());
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    const placeholder = container.querySelector("[data-banner-placeholder]");
    expect(placeholder).toHaveStyle({ width: "300px", height: "250px" });

    rects.mockReturnValue({ length: 1 } as DOMRectList);
    window.dispatchEvent(new Event("resize"));

    const frame = await screen.findByTitle("Advertisement");
    expect(frame.getAttribute("srcdoc")).toContain(TAG);

    rects.mockReturnValue({ length: 0 } as DOMRectList);
    window.dispatchEvent(new Event("resize"));

    await waitFor(() => {
      expect(screen.queryByTitle("Advertisement")).toBeNull();
    });
    expect(frame.isConnected).toBe(false);

    rects.mockReturnValue({ length: 1 } as DOMRectList);
    window.dispatchEvent(new Event("resize"));

    const remounted = await screen.findByTitle("Advertisement");
    expect(remounted).not.toBe(frame);
  });

  it("never grants same-origin or top navigation to ad code", async () => {
    mockRendered(true);
    render(<BannerSlot placement="sidebar" tag={TAG} />);
    const frame = await screen.findByTitle("Advertisement");

    expect(frame.getAttribute("sandbox")).toBe(
      "allow-scripts allow-popups allow-popups-to-escape-sandbox",
    );
  });
});

describe("getBannerTags", () => {
  it("reads non-empty tags per placement", () => {
    expect(
      getBannerTags({
        BANNER_TAG_LEADERBOARD: ` ${TAG} `,
        BANNER_TAG_SIDEBAR: "   ",
        BANNER_TAG_INLINE: undefined,
      }),
    ).toEqual({ leaderboard: TAG });
  });

  it("returns no tags when nothing is configured", () => {
    expect(getBannerTags({})).toEqual({});
  });
});

describe("buildBannerDocument", () => {
  it("wraps the tag and opens links in a new tab", () => {
    const doc = buildBannerDocument(TAG);
    expect(doc.startsWith("<!doctype html>")).toBe(true);
    expect(doc).toContain('<base target="_blank">');
    expect(doc).toContain(`<body>${TAG}</body>`);
  });
});
