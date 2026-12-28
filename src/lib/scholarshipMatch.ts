// Only structured requirements are evidence. A missing value never counts as a match.
interface Facts {
  education_level?: string | null;
  field_of_study?: string | null;
  country_of_residence?: string | null;
  nationality?: string | null;
  gender?: string | null;
  date_of_birth?: string | null;
  gpa?: number | null;
  financial_need?: boolean | null;
}

interface Rules {
  eligible_education_levels?: string[] | null;
  eligible_fields?: string[] | null;
  eligible_countries?: string[] | null;
  eligible_nationalities?: string[] | null;
  eligible_genders?: string[] | null;
  min_age?: number | null;
  max_age?: number | null;
  min_gpa?: number | null;
  financial_need_required?: boolean | null;
}

export type Status = "match" | "review" | "conflict";
type Check = { label: string; requirement: string; status: Status; explanation: string };
export type Match = { status: Status; checks: Check[]; matched: number };

const normalize = (s: string) => s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
const aliases = new Map([
  ["bachelor's degree", "bachelor"], ["bachelors", "bachelor"], ["bachelor's", "bachelor"],
  ["master's degree", "master"], ["masters", "master"], ["master's", "master"],
  ["phd / doctorate", "phd"], ["ph.d.", "phd"], ["doctorate", "phd"], ["doctoral", "phd"],
]);

function ageOn(birth: string | null | undefined, today: string): number | null {
  if (!birth || !/^\d{4}-\d{2}-\d{2}$/.test(birth) || birth > today) return null;
  const parsed = new Date(birth);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== birth) return null;
  return Number(today.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(today.slice(5) < birth.slice(5));
}

export function checkRequirements(
  profile: Facts | null | undefined,
  rules: Rules,
  today = new Date().toISOString().slice(0, 10),
): Match {
  const checks: Check[] = [];
  function add(label: string, requirement: string, status: Status, explanation: string) {
    checks.push({ label, requirement, status, explanation });
  }

  function listed(label: string, allowed: string[] | null | undefined, value: string | null | undefined) {
    const names = allowed?.map(s => s?.trim()).filter(Boolean) ?? [];
    const options = names.map(normalize);
    if (!options.length || options.some(s => ["all", "any", "open to all"].includes(s))) return;
    const requirement = names.join(", ");
    const fact = normalize(value ?? "");
    if (!fact || fact === "prefer-not-to-say" || fact === "other") {
      return add(label, requirement, "review", "No comparable profile value.");
    }
    const level = label === "Education";
    const canonical = (s: string) => level ? aliases.get(s) ?? s : s;
    const matches = options.some(s => canonical(s) === canonical(fact));
    if (matches || (level && (
      (options.includes("undergraduate") && ["bachelor", "associate's degree"].includes(canonical(fact))) ||
      (options.includes("graduate") && ["master", "phd"].includes(canonical(fact)))
    ))) {
      add(label, requirement, "match", "Your profile matches this list.");
    } else if (options.some(s => ["international", "domestic", "other"].includes(s)) ||
      (label === "Field of study" && (options.includes("stem") || fact === "stem")) ||
      (["Nationality", "Residence"].includes(label) && (fact.length <= 3 || options.some(s => s.length <= 3)))) {
      add(label, requirement, "review", "Check how the provider defines this group.");
    } else {
      add(label, requirement, "conflict", "Your profile value is not listed. Check for equivalent terms.");
    }
  }

  listed("Education", rules.eligible_education_levels, profile?.education_level);
  listed("Field of study", rules.eligible_fields, profile?.field_of_study);

  const minimum = rules.min_gpa;
  if (minimum != null) {
    const gpa = profile?.gpa;
    const onScale = (n: number) => Number.isFinite(n) && n >= 0 && n <= 4;
    const requirement = onScale(minimum) ? "Minimum " + minimum + " on a 4.0 scale" : "Verify grading scale";
    if (gpa == null || !onScale(minimum) || !onScale(gpa)) {
      add("GPA", requirement, "review", "Check the grading scale and your profile GPA.");
    } else if (gpa < minimum) {
      add("GPA", requirement, "conflict", "Your GPA is below the listed minimum.");
    } else {
      add("GPA", requirement, "match", "Your GPA meets the listed minimum.");
    }
  }

  const { min_age: min, max_age: max } = rules;
  if (min != null || max != null) {
    const range = min == null ? "Up to " + max : max == null ? "At least " + min : min + "–" + max;
    const age = ageOn(profile?.date_of_birth, today);
    const invalid = [min, max].some(n => n != null && (!Number.isInteger(n) || n < 0)) ||
      (min != null && max != null && min > max);
    if (invalid || age == null) {
      add("Age", range, "review", "Verify your birth date and the provider's age range.");
    } else {
      const inside = (min == null || age >= min) && (max == null || age <= max);
      add("Age", range, inside ? "match" : "conflict",
        (inside ? "Within" : "Outside") + " the range today. Verify the provider's cutoff date.");
    }
  }

  listed("Residence", rules.eligible_countries, profile?.country_of_residence);
  listed("Nationality", rules.eligible_nationalities, profile?.nationality);
  listed("Gender", rules.eligible_genders, profile?.gender);
  if (rules.financial_need_required) {
    // The database defaults financial_need to false even on incomplete profiles.
    const indicated = profile?.financial_need === true;
    add("Financial need", "Evidence required", indicated ? "match" : "review",
      indicated ? "Need indicated. Confirm which documents are required." : "Check the evidence required by the provider.");
  }

  const matched = checks.filter(c => c.status === "match").length;
  const status = checks.some(c => c.status === "conflict") ? "conflict"
    : checks.length > 0 && matched === checks.length ? "match" : "review";
  return { status, checks, matched };
}

export function compareMatches(a: { match: Match }, b: { match: Match }) {
  const order = { match: 0, review: 1, conflict: 2 };
  return order[a.match.status] - order[b.match.status] || b.match.matched - a.match.matched;
}
