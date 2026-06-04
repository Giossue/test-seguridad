import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, "..");
const workspaceRoot = resolve(projectRoot, "..");
const distRoot = resolve(projectRoot, "dist");
const bundlePath = resolve(workspaceRoot, "bundle.html");

function isLocalAsset(assetUrl) {
  return (
    !assetUrl.startsWith("http://") &&
    !assetUrl.startsWith("https://") &&
    !assetUrl.startsWith("//")
  );
}

function assetPathFromUrl(assetUrl) {
  return resolve(distRoot, assetUrl.replace(/^\//, ""));
}

let html = await readFile(resolve(distRoot, "index.html"), "utf8");

const stylesheetRegex =
  /<link\b(?=[^>]*rel="stylesheet")(?=[^>]*href="([^"]+)")[^>]*>/g;
const stylesheetMatches = [...html.matchAll(stylesheetRegex)];

for (const match of stylesheetMatches) {
  const href = match[1];

  if (!isLocalAsset(href)) {
    continue;
  }

  const css = await readFile(assetPathFromUrl(href), "utf8");
  html = html.replace(
    match[0],
    `<style>\n${css.replaceAll("</style>", "<\\/style>")}\n</style>`,
  );
}

const moduleScriptRegex =
  /<script\b(?=[^>]*type="module")(?=[^>]*src="([^"]+)")[^>]*><\/script>/g;
const moduleScriptMatches = [...html.matchAll(moduleScriptRegex)];

for (const match of moduleScriptMatches) {
  const src = match[1];

  if (!isLocalAsset(src)) {
    continue;
  }

  const js = await readFile(assetPathFromUrl(src), "utf8");
  html = html.replace(
    match[0],
    `<script type="module">\n${js.replaceAll("</script>", "<\\/script>")}\n</script>`,
  );
}

await writeFile(bundlePath, html, "utf8");
console.log(`bundle.html generado en ${bundlePath}`);
