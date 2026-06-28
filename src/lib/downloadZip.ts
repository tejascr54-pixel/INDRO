import JSZip from "jszip";

// Bundle all project source files at build time as raw strings.
const sourceFiles = import.meta.glob(
  [
    "/src/**/*",
    "/public/**/*",
    "/index.html",
    "/package.json",
    "/bun.lock",
    "/tsconfig*.json",
    "/vite.config.ts",
    "/vitest.config.ts",
    "/tailwind.config.ts",
    "/postcss.config.js",
    "/eslint.config.js",
    "/components.json",
    "/README.md",
    "/supabase/**/*",
    "/.github/**/*",
  ],
  { query: "?raw", import: "default", eager: true }
) as Record<string, string>;

export async function downloadProjectZip(filename = "indro-source.zip") {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(sourceFiles)) {
    // strip leading slash so paths inside the zip are relative
    zip.file(path.replace(/^\//, ""), content);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
