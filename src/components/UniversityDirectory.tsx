import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUpRight, Bookmark, CalendarDays, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { sources, universities, validBatch, type Award, type Directory } from "@/lib/universities";
import { deadlineInfo } from "@/lib/scholarshipDeadline";
import HeroSection from "./HeroSection";
import { Button } from "./ui/button";

const key = "grantly:university-bookmarks:v1";

function readBookmarks(): string[] {
  try {
    const links = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(links) ? links.filter(s => typeof s === "string") : [];
  } catch { return []; }
}

async function loadDirectory() {
  const response = await fetch("/university-listings.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("University directory unavailable");
  const data: Directory = await response.json();
  if (!universities.every(id => validBatch(id, data[id]))) throw new Error("Invalid university directory");
  return data;
}

function calendarFile(award: Award) {
  const date = award.deadline!.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z/, "Z");
  const title = award.title.replace(/[\r\n]/g, " ").replace(/[\\,;]/g, "\\$&");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Grantly//University listings//EN",
    "BEGIN:VEVENT", "UID:" + award.link, "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + date,
    "SUMMARY:Deadline - " + title, "URL:" + award.link, "END:VEVENT", "END:VCALENDAR", "",
  ];
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
}

export default function UniversityDirectory({ home = false }: { home?: boolean }) {
  const query = useQuery({ queryKey: ["university-directory"], queryFn: loadDirectory,
    staleTime: 900_000, refetchInterval: 3_600_000, retry: 1 });
  const [term, setTerm] = useState("");
  const [provider, setProvider] = useState("");
  const [mode, setMode] = useState("all");
  const [limit, setLimit] = useState(6);
  const [saved, setSaved] = useState(readBookmarks);
  const today = new Date().toISOString().slice(0, 10);
  const batches = universities.map(id => query.data?.[id]);
  const oldest = provider ? query.data?.[provider as keyof Directory]?.checked : batches.map(group => group?.checked || "").sort()[0];
  const stale = oldest && Date.now() - Date.parse(oldest) > 48 * 3_600_000;
  // Interleave sources so a larger directory doesn't fill the entire first page.
  const all = Array.from({ length: Math.max(...batches.map(group => group?.awards.length ?? 0)) },
    (_, i) => batches.flatMap(group => group?.awards[i] ? [group.awards[i]] : [])).flat()
    .filter(a => !a.deadline || a.deadline >= today);
  const words = term.trim().toLowerCase().split(/\s+/);
  const results = all.filter(a => {
    const source = sources[a.provider];
    const text = [a.title, a.subject, a.audience, a.value, source.name, source.country].join(" ").toLowerCase();
    return (!provider || provider === a.provider) && (mode !== "saved" || saved.includes(a.link))
      && (mode !== "dated" || !!a.deadline) && words.every(word => text.includes(word));
  });
  if (mode === "dated") results.sort((a, b) => a.deadline!.localeCompare(b.deadline!));

  function search(keyword: string) {
    setTerm(keyword);
    setProvider("");
    setMode("all");
    setLimit(6);
    document.getElementById("directory")?.focus();
    document.getElementById("directory")?.scrollIntoView({ block: "start" });
  }

  function bookmark(link: string) {
    const remove = saved.includes(link);
    const next = remove ? saved.filter(s => s !== link) : [...saved, link];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setSaved(next);
      toast.success(remove ? "Removed from this browser" : "Saved in this browser’s university shortlist");
    } catch { toast.error("Allow browser storage to save a university listing."); }
  }

  return (
    <>
      {home && <HeroSection onSearch={search} />}
      <section id="directory" tabIndex={-1} className={home ? "directory outline-none" : "outline-none"} aria-label="University directory">
        <div className={home ? "frame" : ""}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              {home && <p className="kicker mb-3">University listings</p>}
              <h2 className={home ? "section-title" : "paper-title"}>{home ? "Explore scholarships" : "From university websites"}</h2>
            </div>
            {oldest && <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw size={14} />{stale ? "Last checked" : provider ? "Source checked" : "Sources checked"} {deadlineInfo(oldest).date}
            </p>}
          </div>
          {stale && <p className="mt-4 text-sm text-amber-900 dark:text-amber-200" role="status">
            Some information is over two days old. Check the latest details on the university website.
          </p>}
          {!home && <p className="mt-2 text-muted-foreground">These listings come directly from universities. Bookmarks here stay in this browser, separate from your account.</p>}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_260px_210px]">
            <div className="relative sm:col-span-2 lg:col-auto">
              <Search size={17} className="absolute left-4 top-3.5 text-muted-foreground" />
              <input type="search" value={term} className="field w-full pl-11" placeholder="Filter by subject or country"
                aria-label="Filter university listings" onChange={e => { setTerm(e.target.value); setLimit(6); }} />
            </div>
            <select className="field" aria-label="University" value={provider} onChange={e => { setProvider(e.target.value); setLimit(6); }}>
              <option value="">All universities</option>
              {universities.map(id => <option key={id} value={id}>{sources[id].name}</option>)}
            </select>
            <select className="field" aria-label="Show listings" value={mode} onChange={e => { setMode(e.target.value); setLimit(6); }}>
              <option value="all">All listings</option>
              <option value="dated">With deadlines</option>
              <option value="saved">Saved on this device</option>
            </select>
          </div>
          {query.isError ? <p role="alert" className="mt-6">University listings could not load. <Button variant="link" onClick={() => query.refetch()}>Retry</Button></p> :
            query.isLoading ? <p role="status" className="py-8">Loading listings…</p> :
            <>
              <div className="my-4 flex items-center justify-between text-sm text-muted-foreground">
                <span role="status">{results.length} {results.length === 1 ? "listing" : "listings"}</span>
                {(term || provider || mode !== "all") && <button className="font-bold text-primary underline" onClick={() => search("")}>Clear filters</button>}
              </div>
              {results.length === 0 && <p className="paper">{mode === "saved" ? "No matching bookmarks on this device." : "No listings match these filters. Try another subject or university."}</p>}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, limit).map(award => {
                  const school = sources[award.provider];
                  const marked = saved.includes(award.link);
                  return (
                    <article key={award.link} className="directory-card">
                      <div className="flex items-center gap-3">
                        <span className={"institution " + award.provider} aria-hidden="true">{school.initials}</span>
                        <div className="min-w-0 text-sm"><strong>{school.name}</strong><p className="text-muted-foreground">{school.country}</p></div>
                        <Button variant="ghost" size="icon" className="ml-auto shrink-0" aria-label={(marked ? "Remove bookmark for " : "Bookmark ") + award.title}
                          aria-pressed={marked} onClick={() => bookmark(award.link)}>
                          <Bookmark className={marked ? "fill-current text-primary" : ""} />
                        </Button>
                      </div>
                      <h3 className="mt-5 break-words text-xl font-bold leading-snug tracking-tight">{award.title}</h3>
                      <p className="mb-5 mt-2 break-words text-[15px] leading-relaxed text-muted-foreground">{[award.subject, award.audience, award.value].filter(Boolean).join(" · ")}</p>
                      <div className="mt-auto border-t pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-2"><CalendarDays size={15} />{award.deadline ? deadlineInfo(award.deadline).date : "Check deadline with provider"}</span>
                          {award.deadline && <a className="font-bold text-primary underline" download="scholarship.ics" href={calendarFile(award)}>Add to calendar</a>}
                        </div>
                        <a className="mt-4 inline-flex items-center gap-1.5 font-bold text-primary hover:underline" target="_blank" rel="noopener noreferrer" href={award.link}>
                          View at university <ArrowUpRight size={17} />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-xl text-sm text-muted-foreground">Selected university listings. Confirm availability and closing times on the official page. {home && "Bookmarks stay in this browser."}</p>
                {limit < results.length && <Button className="rounded-full px-5" variant="outline" onClick={() => setLimit(limit + 6)}>Show more <ArrowDown /></Button>}
              </div>
            </>}
        </div>
      </section>
    </>
  );
}
