import {
  getReceiptDownloadName,
  isAllowedReceiptDownloadUrl,
} from "./downloadValidation";

export interface ReceiptElements {
  title: HTMLElement;
  copy: HTMLElement;
  link: HTMLAnchorElement;
}

// Fills in the download thanks page from its ?url= parameter. It only ever
// points the download link at a validated mirrors.kodi.tv file; it never
// starts a download itself, so the visitor must click the link.
export function applyReceiptDownload(
  downloadUrl: string | null,
  { title, copy, link }: ReceiptElements,
) {
  const safeDownloadUrl = isAllowedReceiptDownloadUrl(downloadUrl)
    ? downloadUrl
    : null;

  if (safeDownloadUrl) {
    const downloadName = getReceiptDownloadName(safeDownloadUrl);
    title.textContent = `${downloadName} is ready`;
    copy.textContent =
      "Select the download button to save the file from official Kodi mirrors.";
    link.textContent = `Download ${downloadName}`;
    link.href = safeDownloadUrl;
    return;
  }

  title.textContent = "Choose a Kodi download";
  copy.textContent = downloadUrl
    ? "This link does not point to an official Kodi mirror file. Choose a download instead."
    : "No download file was selected. Choose a download instead.";
  link.textContent = "Choose a download";
  link.href = "/download";
}
