import { toPng } from "html-to-image";

export const SLIDE_W = 1080;
export const SLIDE_H = 1350;

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "slide";

/** Renders a 1080x1350 node to PNG and triggers a download. */
export async function exportNodeToPng(node: HTMLElement, filename: string) {
  const opts = {
    pixelRatio: 1,
    cacheBust: true,
    width: SLIDE_W,
    height: SLIDE_H,
    // The preview is CSS-scaled down; render the clone at full size.
    style: { transform: "scale(1)", transformOrigin: "top left" },
  };
  await toPng(node, opts); // warm-up pass so fonts are embedded
  const dataUrl = await toPng(node, opts);

  const a = document.createElement("a");
  a.download = filename;
  a.href = dataUrl;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
