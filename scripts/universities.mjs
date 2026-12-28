import { load } from "cheerio";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { officialLink, sources, universities, validBatch } from "../src/lib/universities.ts";

const text = el => el.text().replace(/\s+/g, " ").trim();
const months = "January February March April May June July August September October November December".split(" ");
export function parseDate(label) {
  const date = label.match(/^(\d{1,2}) ([A-Za-z]+) (20\d\d)$/);
  if (!date) return null;
  const iso = [date[3], String(months.indexOf(date[2]) + 1).padStart(2, "0"), date[1].padStart(2,"0")].join("-");
  return Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().startsWith(iso) ? iso : null;
}

export function parsePage(provider, html, page = 0) {
  const $ = load(html);
  const rows = [];
  function add(anchor, title, subject, audience = "", value = "", deadline = null) {
    const link = officialLink(provider, anchor.attr("href") || "");
    if (link && title.length >= 3 && title.length <= 300) {
      rows.push({ provider, title, link, subject: subject.slice(0, 250), audience: audience.slice(0, 200),
        value: value.length <= 150 ? value : "", deadline });
    }
  }
  if (provider === "soton") {
    $("main .copy li a[href]").each((_, a) => {
      const name = text($(a));
      if (!/scholarship|fellowship|bursar|studentship|award/i.test(name)) return;
      const note = text($(a).closest("li")).replace(name, "").replace(/^[\s–—-]+/,"");
      add($(a), name, page ? "Undergraduate" : "Postgraduate", note.length < 95 ? note : "");
    });
  } else if (provider === "uq") {
    $(".card--scholarship").each((_, item) => {
      const card = $(item);
      if (!card.find(".card__status--open").length) return;
      const field = selector => text(card.find(selector));
      add(card.find("a.card__link"), field(".card__title"), field(".field-study-area"),
        field(".field-scholarship-focus"), field(".field-scholarship-value-text").replace(/\$(?=\d)/g,"A$"),
        parseDate(field(".field-applications-close")));
    });
  } else if (provider === "swan") {
    $("a.text-card").each((_, a) => {
      const card = $(a);
      const info = text(card.find(".card-text"));
      const deadline = parseDate(info.match(/Closing date:\s*(\d{1,2} [A-Za-z]+ 20\d\d)/i)?.[1] ?? "");
      if (deadline) add(card, text(card.find(".card-title")), text(card.find(".card-subtitle")),
        info.split(/Open to:\s*/i)[1], "", deadline);
    });
  }
  if (!rows.length) throw new Error("No recognizable awards on page " + (page + 1));
  return rows;
}

export function refresh(provider, get, previous, checked) {
  try {
    const items = new Map();
    const byTitle = new Map();
    for (const [i, url] of sources[provider].urls.entries()) {
      for (const row of parsePage(provider, get(url), i)) {
        const normalizedTitle = row.title.toLowerCase();
        const old = items.get(row.link) || byTitle.get(normalizedTitle);
        byTitle.set(normalizedTitle, old || row);
        if (!old) items.set(row.link, row);
        else if (provider === "soton" && old.subject !== row.subject) {
          old.subject = "Undergraduate and postgraduate";
          if (old.audience !== row.audience) old.audience = "";
        }
      }
    }
    const batch = { checked, awards: [...items.values()] };
    if (!validBatch(provider, batch)) throw new Error("Invalid award data");
    return batch;
  } catch (error) {
    console.warn("::warning::" + provider + " refresh failed. " + error.message.split("\n")[0]);
    if (validBatch(provider, previous)) return previous;
    throw error;
  }
}

// Only configured URLs are fetched. No crawling of result links or student information.
function fetchPage(url) {
  return execFileSync("curl", ["--fail","--silent","--show-error","--compressed","--proto","=https",
    "--max-time","18","--retry","1","--max-filesize","3000000","--user-agent","Grantly/1.0 (+https://grantly.uz/contact)", url],
    { encoding: "utf8", maxBuffer: 3_000_000 });
}

if (import.meta.main) {
  const path = "public/university-listings.json";
  const baseline = process.argv.includes("--initial") ? {} : JSON.parse(readFileSync(path, "utf8"));
  let last = {};
  if (process.argv.includes("--deployed")) {
    try { last = JSON.parse(fetchPage("https://grantly.uz/university-listings.json")); }
    catch { console.warn("Using bundled snapshot if a source fails"); }
  }
  const now = new Date().toISOString();
  const result = {};
  for (const id of universities) {
    const old = validBatch(id, last?.[id]) && last[id].checked > (baseline[id]?.checked ?? "") &&
      last[id].checked <= now ? last[id] : baseline[id];
    const batch = refresh(id, fetchPage, old, now);
    result[id] = batch;
    console.log(id, batch.awards.length, "records from", batch.checked);
  }
  writeFileSync(path, JSON.stringify(result, null, 2) + "\n");
}
