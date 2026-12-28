import { AlertTriangle, CheckCircle2, CircleHelp } from "lucide-react";
import type { Match } from "@/lib/scholarshipMatch";

const states = {
  match: { title: "Listed checks match", short: "Matches", Icon: CheckCircle2, style: "text-emerald-800 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-200" },
  review: { title: "Needs review", short: "Review", Icon: CircleHelp, style: "text-blue-800 bg-blue-50 dark:bg-blue-950 dark:text-blue-200" },
  conflict: { title: "Possible mismatch", short: "Check", Icon: AlertTriangle, style: "text-amber-900 bg-amber-50 dark:bg-amber-950 dark:text-amber-200" },
};

export function MatchBadge({ match }: { match: Match }) {
  const { title, Icon, style } = states[match.status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${style}`}>
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {title}
    </span>
  );
}

export function MatchSummary({ match }: { match: Match }) {
  return (
    <section aria-label="Profile comparison" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2" role="status">
        <MatchBadge match={match} />
        {match.checks.length > 0 && (
          <span className="text-sm font-medium">{match.matched} of {match.checks.length} matched</span>
        )}
      </div>
      {match.checks.length === 0 ? (
        <p className="text-sm">No structured criteria are available for comparison. Read the full requirements.</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {match.checks.map(check => {
            const { short, Icon, style } = states[check.status];
            return (
              <li key={check.label} className="flex items-start gap-3 p-3 text-sm">
                <span className={`mt-0.5 rounded-full p-1 ${style}`}><Icon className="h-4 w-4" aria-label={short} /></span>
                <div className="min-w-0 break-words">
                  <p className="font-semibold">{check.label} <span className="font-normal">· {check.requirement}</span></p>
                  <p className="mt-0.5 text-muted-foreground">{check.explanation}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        These checks cover listed criteria only. Confirm the full rules and deadlines with the scholarship provider.
      </p>
    </section>
  );
}
