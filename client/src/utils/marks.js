// Splits a URL into { text, mark } parts so the risky bits can be highlighted.
const words = /verify|login|urgent|password|signin|suspend|confirm/gi;
const brands =
  /paypal|google|amazon|microsoft|apple|facebook|netflix|instagram/g;

export function marks(url, failed = []) {
  const found = [];
  const add = (re, mark, text = url, offset = 0) => {
    for (const m of text.matchAll(re))
      found.push([m.index + offset, m.index + offset + m[0].length, mark]);
  };
  const [, scheme = "", host = ""] =
    url.match(/^(https?:\/\/)?([^/?#]*)/i) || [];
  if (failed.includes("HTTPS")) add(/^http:\/\//gi, "scheme");
  if (failed.includes("At sign")) add(/@|%40/g, "word");
  if (failed.includes("Sensitive keywords")) add(words, "word");
  // Same digit swaps as the server, so "paypa1" is marked too.
  if (failed.includes("Brand mismatch"))
    add(
      brands,
      "brand",
      host.toLowerCase().replaceAll("0", "o").replaceAll("1", "l"),
      scheme.length,
    );

  const parts = [];
  let at = 0;
  for (const [start, end, mark] of found.sort((a, b) => a[0] - b[0])) {
    if (start < at) continue;
    if (start > at) parts.push({ text: url.slice(at, start) });
    parts.push({ text: url.slice(start, end), mark });
    at = end;
  }
  if (at < url.length) parts.push({ text: url.slice(at) });
  return parts;
}
