// Scholarship deadlines are calendar dates. Always render the published day,
// including for students in time zones west of UTC.
const formatDate = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export function deadlineInfo(deadline: string | null, today = new Date().toISOString().slice(0, 10)) {
  const date = deadline?.slice(0, 10);
  const time = Date.parse(date ?? "");
  if (!date || !Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) {
    return { days: null, date: "Check provider", label: "Check provider", urgent: false };
  }
  const days = (time - Date.parse(today)) / 86_400_000;
  const label = days < 0 ? "Past deadline" : days === 0 ? "Due today"
    : days === 1 ? "1 day left" : days + " days left";
  return { days, date: formatDate.format(time), label, urgent: days >= 0 && days <= 7 };
}

export function dueSoon(deadline: string | null, today?: string) {
  const { days } = deadlineInfo(deadline, today);
  return days !== null && days >= 0 && days <= 30;
}
