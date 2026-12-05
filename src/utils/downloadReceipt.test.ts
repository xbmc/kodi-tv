import { beforeEach, describe, expect, it } from "vitest";
import { applyReceiptDownload, type ReceiptElements } from "./downloadReceipt";

const MIRROR =
  "https://mirrors.kodi.tv/releases/windows/win64/kodi-22.0-Piers-x64.exe";

let elements: ReceiptElements;

beforeEach(() => {
  document.body.innerHTML = `
    <h1 id="title"></h1><p id="copy"></p>
    <a id="link" href="/download">Choose a download</a>`;
  elements = {
    title: document.getElementById("title")!,
    copy: document.getElementById("copy")!,
    link: document.getElementById("link") as HTMLAnchorElement,
  };
});

describe("applyReceiptDownload", () => {
  it("points the link at a valid mirror file without starting a download", () => {
    applyReceiptDownload(MIRROR, elements);

    expect(elements.link.getAttribute("href")).toBe(MIRROR);
    expect(elements.link.textContent).toBe("Download kodi-22.0-Piers-x64.exe");
    expect(elements.title.textContent).toBe("kodi-22.0-Piers-x64.exe is ready");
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
    expect(elements.copy.textContent).toContain("official Kodi mirror");
  });

  it("asks for a choice when no file was selected", () => {
    applyReceiptDownload(null, elements);

    expect(elements.link.getAttribute("href")).toBe("/download");
    expect(elements.copy.textContent).toBe(
      "No download file was selected. Choose a download instead.",
    );
  });
});
