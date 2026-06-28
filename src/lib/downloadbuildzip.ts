import JSZip from "jszip";

/**
 * Downloads the currently-running built app (index.html + /assets/* + public files)
 * as a ZIP. Works against the live deployment by fetching same-origin URLs the
 * browser already has access to.
 */
export async function downloadBuildZip(filename = "indro-dist.zip") {
  const zip = new JSZip();
  const origin = window.location.origin;

  // 1. Grab index.html
  const indexRes = await fetch(`${origin}/index.html`, { cache: "no-store" });
  if (!indexRes.ok) throw new Error("Could not fetch index.html");
  const indexHtml = await indexRes.text();
  zip.file("index.html", indexHtml);

  // 2. Parse referenced assets (scripts, stylesheets, modulepreload, icons)
  const doc = new DOMParser().parseFromString(indexHtml, "text/html");
  const urls = new Set<string>();
  doc.querySelectorAll("script[src]").forEach((el) =>
    urls.add((el as HTMLScriptElement).getAttribute("src") || "")
  );
  doc.querySelectorAll("link[href]").forEach((el) =>
    urls.add((el as HTMLLinkElement).getAttribute("href") || "")
  );

  // 3. Add common public files
  ["/favicon.ico", "/robots.txt", "/placeholder.svg"].forEach((p) => urls.add(p));

  // 4. Fetch each asset and add to zip preserving its path
  await Promise.all(
    [...urls]
      .filter((u) => u && !/^https?:\/\//i.test(u) && !u.startsWith("data:"))
      .map(async (u) => {
        const path = u.startsWith("/") ? u : `/${u}`;
        try {
          const res = await fetch(origin + path, { cache: "no-store" });
          if (!res.ok) return;
          const blob = await res.blob();
          zip.file(path.replace(/^\//, ""), blob);
        } catch {
          /* skip missing asset */
        }
      })
  );

  const out = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(out);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
