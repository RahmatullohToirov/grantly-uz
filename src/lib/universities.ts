// University directories are public. They never contain Supabase IDs or student data.
export const sources = {
  soton: { name: "University of Southampton", country: "United Kingdom", initials: "SO",
    urls: ["https://www.southampton.ac.uk/study/fees-funding/postgraduate/scholarships",
           "https://www.southampton.ac.uk/study/fees-funding/undergraduate/scholarships"] },
  uq: { name: "University of Queensland", country: "Australia", initials: "UQ",
    urls: ["https://scholarships.uq.edu.au/scholarships", "https://scholarships.uq.edu.au/scholarships?page=1"] },
  swan: { name: "Swansea University", country: "United Kingdom", initials: "SU",
    urls: ["https://www.swansea.ac.uk/postgraduate/scholarships/research/"] },
};
export type University = keyof typeof sources;
export const universities = Object.keys(sources) as University[];
export type Award = {
  provider: University;
  title: string;
  link: string;
  subject: string;
  audience: string;
  value: string;
  deadline: string | null;
};
export type Directory = Partial<Record<University, { checked: string; awards: Award[] }>>;

export function officialLink(id: University, link: string): string | null {
  try {
    const origin = new URL(sources[id].urls[0]).origin;
    const url = new URL(link, origin);
    if (url.origin !== origin || url.username || url.password) return null;
    const prefixes = {
      soton: ["/study/fees-funding/scholarships/", "/studentservices/money-matters/"],
      uq: ["/scholarship/"],
      swan: ["/postgraduate/scholarships/research/"],
    };
    if (!prefixes[id].some(p => url.pathname.startsWith(p) && url.pathname.length > p.length)) return null;
    return origin + url.pathname;
  } catch { return null; }
}

export function validBatch(id: University, data: Directory[University]) {
  return !!data && Number.isFinite(Date.parse(data.checked)) && Array.isArray(data.awards)
    && data.awards.length > 0 && data.awards.length <= 500 && data.awards.every(a =>
      a && a.provider === id && typeof a.link === "string" && a.link === officialLink(id, a.link)
      && [a.title, a.subject, a.audience, a.value].every(v => typeof v === "string" && v.length <= 300)
      && a.title.trim().length >= 3 && (a.deadline === null ||
        (typeof a.deadline === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.deadline)
          && Number.isFinite(Date.parse(a.deadline)) && new Date(a.deadline).toISOString().startsWith(a.deadline))));
}
