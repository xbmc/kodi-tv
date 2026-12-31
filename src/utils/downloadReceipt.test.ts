import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyReceiptDownload, type ReceiptElements } from "./downloadReceipt";

const MIRROR =
  "https://mirrors.kodi.tv/releases/windows/win64/kodi-22.0-Piers-x64.exe?https=1";

let elements: ReceiptElements;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = `
    <h1 id="title"></h1><p id="copy"></p>
    <a id="link" href="https://stale.example/old.exe">Stale label</a>`;
  elements = {
    title: document.getElementById("title")!,
    copy: document.getElementById("copy")!,
    link: document.getElementById("link") as HTMLAnchorElement,
  };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("applyReceiptDownload", () => {
  it("points the link at a valid mirror file without starting a download", () => {
    applyReceiptDownload(MIRROR, elements);

    expect(elements.link.getAttribute("href")).toBe(MIRROR);
    expect(elements.link.textContent).toBe("Download kodi-22.0-Piers-x64.exe");
    expect(elements.title.textContent).toBe("kodi-22.0-Piers-x64.exe is ready");
    expect(elements.copy.textContent).toBe(
      "Select the download button to save the file from official Kodi mirrors.",
    );
    // The old page injected a hidden download iframe after 250ms.
    vi.advanceTimersByTime(5000);
    expect(document.querySelectorAll("iframe")).toHaveLength(0);
  });

  it.each([
    "https://evil.example/kodi.exe",
    "http://mirrors.kodi.tv/releases/kodi.exe",
    "https://mirrors.kodi.tv/releases/readme.txt",
    "javascript:alert(1)",
  ])("leaves the link on /download for %s", url => {
    applyReceiptDownload(url, elements);

    expect(elements.link.getAttribute("href")).toBe("/download");
    expect(elements.title.textContent).toBe("Choose a Kodi download");
    expect(elements.copy.textContent).toBe(
      "This link does not point to an official Kodi mirror file. Choose a download instead.",
    );
    expect(elements.link.textContent).toBe("Choose a download");
  });

  it.each([null, ""])("asks for a choice when no file was selected (%j)", url => {
    applyReceiptDownload(url, elements);

    expect(elements.link.getAttribute("href")).toBe("/download");
    expect(elements.copy.textContent).toBe(
      "No download file was selected. Choose a download instead.",
    );
    expect(elements.title.textContent).toBe("Choose a Kodi download");
    expect(elements.link.textContent).toBe("Choose a download");
  });
});
