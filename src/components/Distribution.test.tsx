import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Distribution } from "./Distribution";

const dist = {
  name: "Linux",
  icon: "/images/linux.webp",
  howto: "https://kodi.wiki/view/HOW-TO:Install_Kodi_for_Linux",
  releases: [],
};

const placements = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("[data-banner-placement]")).map(el =>
    el.getAttribute("data-banner-placement"),
  );

describe("Distribution banner slots", () => {
  it("renders no ad slots without tags", () => {
    const { container } = render(<Distribution dist={dist} />);
    expect(placements(container)).toEqual([]);
    expect(container.querySelector("aside")).toBeNull();
  });

  it("renders every configured slot and a fixed-width sidebar column", () => {
    const { container } = render(
      <Distribution
        dist={dist}
        bannerTags={{
          leaderboard: "<div>lb</div>",
          sidebar: "<div>sb</div>",
          inline: "<div>in</div>",
        }}
      />,
    );

    expect(placements(container)).toEqual(["leaderboard", "inline", "sidebar"]);
    expect(container.querySelector("aside")?.parentElement?.className).toContain(
      "2xl:grid-cols-[minmax(0,1fr)_340px]",
    );
    expect(
      container.querySelector('[data-banner-placement="inline"]')?.className,
    ).toContain("2xl:hidden");
  });

  it("keeps the inline slot at every width without a sidebar", () => {
    const { container } = render(
      <Distribution dist={dist} bannerTags={{ inline: "<div>in</div>" }} />,
    );
    expect(
      container.querySelector('[data-banner-placement="inline"]')?.className,
    ).not.toContain("2xl:hidden");
    expect(container.querySelector("aside")).toBeNull();
  });
});
