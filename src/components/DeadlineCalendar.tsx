import { useMemo } from "react";
import { Link } from "react-router-dom";
import { deadlineInfo } from "@/lib/scholarshipDeadline";
import { useTrackedScholarships } from "@/hooks/useDashboardData";
import { useSavedScholarships } from "@/hooks/useScholarships";

interface DeadlineItem {
  id: string;
  title: string;
  deadline: string;
  type: 'saved' | 'applied';
  daysUntil: number;
}

export const DeadlineCalendar = () => {
  const { data: trackedScholarships } = useTrackedScholarships();
  const { data: savedScholarships } = useSavedScholarships();

  const today = new Date().toISOString().slice(0, 10);
  const upcomingDeadlines = useMemo(() => {
    const items = new Map<string, DeadlineItem>();
    function add(id: string, title: string, deadline: string | null, type: DeadlineItem["type"]) {
      const { days, date } = deadlineInfo(deadline, today);
      if (days !== null && days >= 0) {
        items.set(id, { id, title, deadline: date, daysUntil: days, type });
      }
    }
    savedScholarships?.forEach(s => add(s.id, s.title, s.deadline, "saved"));
    trackedScholarships?.forEach(s => add(s.scholarship_id, s.title, s.deadline, "applied"));
    return [...items.values()].sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 5);
  }, [trackedScholarships, savedScholarships, today]);

  return (
    <section className="paper">
      <h2 className="paper-title">Upcoming deadlines</h2>
      {upcomingDeadlines.length ? <ul className="mt-2 divide-y">
        {upcomingDeadlines.map(item => (
          <li key={item.id} className="flex items-center gap-3 py-4">
            <div aria-hidden="true" className="grid h-14 w-14 shrink-0 place-content-center rounded-xl bg-accent text-center text-primary">
              <span className="text-xs font-bold uppercase">{item.deadline.slice(0, 3)}</span>
              <span className="text-xl font-bold leading-6">{item.deadline.split(" ")[1].replace(",", "")}</span>
            </div>
            <div className="min-w-0">
              <Link className="line-clamp-2 break-words font-bold hover:underline" to={item.type === "saved"
                ? "/scholarships?tab=saved&award=" + encodeURIComponent(item.id) : "/resources?tool=tracker"}>{item.title}</Link>
              <div className="mt-1 flex flex-wrap gap-2 text-sm text-muted-foreground">
                <span>{item.type === "saved" ? "Saved" : "Tracked"}</span>·
                <span className={item.daysUntil <= 3 ? "font-bold text-amber-800 dark:text-amber-200" : ""}>
                  {item.daysUntil === 0 ? "Today" : item.daysUntil === 1 ? "1 day left" : item.daysUntil + " days left"}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul> : <p className="my-3 text-sm text-muted-foreground">Save or track a scholarship with a closing date to see it here.</p>}
      <Link to="/scholarships?tab=deadlines" className="inline-block text-sm font-bold text-primary">Browse deadlines →</Link>
    </section>
  );
};
