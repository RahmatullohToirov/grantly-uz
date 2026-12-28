import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon } from "lucide-react";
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

  const getUrgencyColor = (daysUntil: number) => {
    if (daysUntil <= 3) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    if (daysUntil <= 7) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    if (daysUntil <= 14) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
  };

  if (upcomingDeadlines.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Upcoming Deadlines
          </CardTitle>
          <CardDescription>
            Your saved and tracked scholarship deadlines
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            No upcoming deadlines. Save some scholarships to track their deadlines!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Upcoming Deadlines
        </CardTitle>
        <CardDescription>
          {upcomingDeadlines.length} deadline{upcomingDeadlines.length !== 1 ? 's' : ''} coming up
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcomingDeadlines.map(item => (
          <div 
            key={item.id} 
            className="flex items-center justify-between p-3 rounded-lg border bg-card"
          >
            <div className="flex-1 min-w-0 mr-3">
              <p className="font-medium text-sm truncate">{item.title}</p>
              <p className="text-xs text-muted-foreground">
                {item.deadline}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="outline" className="text-xs">
                {item.type === 'applied' ? 'Applied' : 'Saved'}
              </Badge>
              <Badge className={`text-xs ${getUrgencyColor(item.daysUntil)}`}>
                {item.daysUntil === 0 ? 'Today' : 
                 item.daysUntil === 1 ? '1 day' : 
                 `${item.daysUntil} days`}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
