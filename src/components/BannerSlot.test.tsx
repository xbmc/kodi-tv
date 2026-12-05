import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BannerSlot } from "./BannerSlot";
import { buildBannerDocument, getBannerTags } from "../utils/bannerTags";

const TAG =
  '<a href="https://ads.example.com"><img src="https://ads.example.com/b.png" alt=""></a>';

describe("BannerSlot", () => {
  it("renders nothing without a tag", () => {
    const { container } = render(<BannerSlot placement="inline" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the tag in a sandboxed iframe sized for the placement", () => {
    render(<BannerSlot placement="leaderboard" tag={TAG} />);

    expect(screen.getByLabelText("Advertisement")).toBeInTheDocument();
    const frame = screen.getByTitle("Advertisement");
    expect(frame.tagName).toBe("IFRAME");
    expect(frame).toHaveAttribute("width", "728");
    expect(frame).toHaveAttribute("height", "90");
    expect(frame.getAttribute("srcdoc")).toContain(TAG);
  });

  it("never grants same-origin or top navigation to ad code", () => {
    render(<BannerSlot placement="sidebar" tag={TAG} />);
    const sandbox = screen.getByTitle("Advertisement").getAttribute("sandbox");

    expect(sandbox).toContain("allow-scripts");
    expect(sandbox).not.toContain("allow-same-origin");
    expect(sandbox).not.toContain("allow-top-navigation");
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
