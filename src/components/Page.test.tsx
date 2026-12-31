import { describe, it, expect } from "vitest";
import { hasSection } from "./Page";

describe("hasSection", () => {
  it("finds a section marker the way Page parses it", () => {
    expect(
      hasSection("Intro\n\nx-section-x store-cta x-section-x\n", "store-cta"),
    ).toBe(true);
    expect(hasSection("x-section-x\r\n  Store-CTA\tx-section-x", "store-cta")).toBe(
      true,
    );
  });

  it("normalizes the requested name the same way", () => {
    expect(hasSection("x-section-x store-cta x-section-x", " Store-CTA ")).toBe(
      true,
    );
  });

  it("ignores other sections and prose that mentions the name", () => {
    expect(hasSection("x-section-x sponsors x-section-x", "store-cta")).toBe(false);
    expect(hasSection("See the store-cta section", "store-cta")).toBe(false);
    expect(hasSection("", "store-cta")).toBe(false);
  });
});
