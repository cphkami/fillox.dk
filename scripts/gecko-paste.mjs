#!/usr/bin/env node
/**
 * npm run gecko:paste
 *
 * Builds integrations/gecko/indsaet-i-gecko.html, the text the owner pastes into Gecko (admin →
 * Indstillinger → Tekster og skabeloner → Generelle skabeloner → "Booking - Alle sider - Header",
 * "Kilde" view), from the commented source integrations/gecko/fillox-booking-theme.css:
 * comments and blank lines removed, wrapped in one <style> element. The commented file is 67 KB,
 * close to a 64 KB text field limit (how Gecko stores the template is not known); this one is
 * about 45 KB and pure ASCII. `npm run check:market` (rule 22) fails when the paste file is not
 * what this script writes from the source, so the two never drift apart.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const GECKO_SOURCE = "integrations/gecko/fillox-booking-theme.css";
export const GECKO_PASTE = "integrations/gecko/indsaet-i-gecko.html";

/** The source without comments, blank lines and trailing spaces. Strings are copied as they are. */
export function stripCss(css) {
  let out = "";
  for (let i = 0; i < css.length; ) {
    const c = css[i];
    if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      if (end < 0) throw new Error(`${GECKO_SOURCE}: unclosed comment at offset ${i}`);
      i = end + 2;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== c) j += css[j] === "\\" ? 2 : 1;
      out += css.slice(i, j + 1);
      i = j + 1;
    } else {
      out += c;
      i += 1;
    }
  }
  return out
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .filter((line) => line.trim() !== "")
    .join("\n");
}

/** The paste file's text, or an Error listing why the source cannot be pasted. */
export function buildGeckoPaste(css) {
  const body = stripCss(css);
  const problems = [];
  const nonAscii = [...new Set(body.match(/[^\x00-\x7f]/g) ?? [])];
  if (nonAscii.length) problems.push(`non-ASCII characters outside comments (${nonAscii.join(" ")}): use CSS escapes`);
  if (/<\/?style/i.test(body)) problems.push("a <style> tag inside the CSS");
  if (/&/.test(body)) problems.push('an "&" outside comments (Gecko may store it as &amp;)');
  if (/@import/i.test(body)) problems.push("an @import (it blocks the booking page while the other server answers)");
  if (problems.length) throw new Error(`${GECKO_SOURCE}: ${problems.join("; ")}`);
  return `<style>\n${body}\n</style>\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const text = buildGeckoPaste(readFileSync(join(root, GECKO_SOURCE), "utf8"));
  writeFileSync(join(root, GECKO_PASTE), text);
  console.log(`${GECKO_PASTE}: ${Buffer.byteLength(text)} bytes, ${text.split("\n").length - 1} lines`);
}
