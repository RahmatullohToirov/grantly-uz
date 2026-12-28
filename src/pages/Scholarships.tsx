import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import UniversityDirectory from "@/components/UniversityDirectory";
import DashboardHeader from "@/components/DashboardHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchBadge } from "@/components/MatchSummary";
import type { Status } from "@/lib/scholarshipMatch";
import { ScholarshipDetailModal } from "@/components/ScholarshipDetailModal";
import { useScholarships, useSavedScholarships, useToggleSaveScholarship, useAddApplication, suggestions, type Scholarship } from "@/hooks/useScholarships";
import { deadlineInfo, dueSoon } from "@/lib/scholarshipDeadline";
import { BookmarkIcon, Search, CalendarDays, MapPin, ArrowUpRight, Check, Plus, Loader2 } from "lucide-react";

const ScholarshipCard = ({ 
  scholarship, 
  onSave,
  onAddToTracker, 
  onViewDetails,
  isSaving, 
  isAddingToTracker 
}: {
  scholarship: Scholarship;
  onSave: (id: string, isSaved: boolean) => void;
  onAddToTracker: (id: string) => void;
  onViewDetails: (scholarship: Scholarship) => void;
  isSaving: boolean;
  isAddingToTracker: boolean;
}) => {
  const deadline = deadlineInfo(scholarship.deadline);
  const amount = scholarship.amount ? new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 0,
  }).format(scholarship.amount) : "Amount varies";
  return (
    <Card className="flex min-w-0 flex-col rounded-2xl p-5 shadow-none transition-shadow hover:shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="mb-2 break-words text-sm text-muted-foreground">{scholarship.source_name || "Scholarship provider"}</p>
          <h2 className="break-words text-xl font-bold leading-snug tracking-tight">{scholarship.title}</h2>
        </div>
        <Button variant="outline" size="icon" className="shrink-0 rounded-full"
          aria-label={scholarship.isSaved ? "Unsave scholarship" : "Save scholarship"} aria-pressed={scholarship.isSaved}
          onClick={() => onSave(scholarship.id, scholarship.isSaved)} disabled={isSaving}>
          {isSaving ? <Loader2 className="animate-spin" /> : <BookmarkIcon className={scholarship.isSaved ? "fill-current" : ""} />}
        </Button>
      </div>
      <div className="my-4 flex flex-wrap items-center gap-2">
        <MatchBadge match={scholarship.match} />
        {scholarship.category && <Badge variant="outline" className="break-words">{scholarship.category}</Badge>}
      </div>
      {scholarship.description && <p className="mb-4 line-clamp-2 break-words text-[15px] leading-relaxed text-muted-foreground">{scholarship.description}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-sm">
        <strong>{amount}</strong>
        {scholarship.location && <span className="flex items-center gap-1"><MapPin size={15}/>{scholarship.location}</span>}
        <span className="flex items-center gap-1.5"><CalendarDays size={15}/>{deadline.date}</span>
        {deadline.urgent && <span className="font-bold text-amber-800 dark:text-amber-300">{deadline.label}</span>}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button className="rounded-full px-4" onClick={() => onViewDetails(scholarship)}>View Details <ArrowUpRight /></Button>
        <Button variant="outline" className="rounded-full px-3" disabled={isAddingToTracker || scholarship.isApplied}
          onClick={() => onAddToTracker(scholarship.id)}>
          {scholarship.isApplied ? <><Check /> Tracked</> : <><Plus /> Track</>}
        </Button>
      </div>
    </Card>
  );
};

const Scholarships = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("award");
  const tab = ["saved", "suggested", "deadlines", "universities"].includes(params.get("tab") ?? "") ? params.get("tab")! : "all";
  const setTab = (view: string) => setParams({ tab: view }, { replace: true });
  const setSelectedId = (id: string | null) => setParams(id ? { tab, award: id } : { tab }, { replace: true });
  const active = useScholarships(search);
  const saved = useSavedScholarships(search);
  const toggleSave = useToggleSaveScholarship();
  const addApplication = useAddApplication();
  const all = active.data ?? [];
  const bookmarks = saved.data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const showStatus = (s: Scholarship) => status === "all" || s.match.status === status;
  const tabs = [
    { id: "all", label: "All opportunities", rows: all },
    { id: "universities", label: "Universities", rows: [] },
    { id: "saved", label: `Saved (${bookmarks.length})`, rows: bookmarks },
    { id: "suggested", label: "Suggested", rows: suggestions(all.filter(showStatus)) },
    { id: "deadlines", label: "Due soon", rows: all.filter(s => dueSoon(s.deadline, today)) },
  ];
  const query = tab === "saved" ? saved : active;
  const selected = (tab === "saved" ? bookmarks : all).find(s => s.id === selectedId);
  const actions = {
    onSave: (id: string, isSaved: boolean) => toggleSave.mutate({ scholarshipId: id, isSaved }),
    onAddToTracker: (id: string) => addApplication.mutate({ scholarshipId: id }),
    isSaving: toggleSave.isPending,
    isAddingToTracker: addApplication.isPending,
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="frame py-10">
        <h1 className="route-title">Scholarship opportunities</h1>
        <p className="mt-2 text-muted-foreground">
          Compare your profile with listed criteria or browse the university directory for more funding.
        </p>
        {tab !== "universities" && <div className="my-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input aria-label="Search scholarships" placeholder="Search by name, field or keyword" className="pl-10"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select aria-label="Profile comparison" value={status} onChange={e => setStatus(e.target.value as Status | "all")}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="all">All comparisons</option>
            <option value="match">Listed checks match</option>
            <option value="review">Needs review</option>
            <option value="conflict">Possible mismatch</option>
          </select>
        </div>}
        <Tabs className="mt-6" value={tab} onValueChange={setTab}>
          <TabsList className="nav-tabs h-auto w-full">
            {tabs.map(t => <TabsTrigger key={t.id} value={t.id} className="px-1">{t.label}</TabsTrigger>)}
          </TabsList>
          {tabs.map(t => {
            if (t.id === "universities") return (
              <TabsContent key={t.id} value={t.id} className="mt-7"><UniversityDirectory /></TabsContent>
            );
            const rows = t.rows.filter(showStatus);
            return (
              <TabsContent key={t.id} value={t.id} className="mt-5 space-y-4">
                {t.id === "suggested" && <p className="text-sm text-muted-foreground">Up to five unsaved, untracked listings without a known mismatch. Browse all opportunities to see every result.</p>}
                {t.id === "deadlines" && <p className="text-sm text-muted-foreground">Deadlines from today through the next 30 days.</p>}
                {query.isLoading ? <Skeleton className="h-56 w-full" /> : query.isError ? (
                  <div role="alert">Unable to load scholarships. <Button variant="link" onClick={() => query.refetch()}>Retry</Button></div>
                ) : rows.length ? <div className="grid gap-5 lg:grid-cols-2">{rows.map(s => (
                  <ScholarshipCard key={s.id} scholarship={s} {...actions} onViewDetails={item => setSelectedId(item.id)} />
                ))}</div> : (
                  <div className="py-12 text-center">
                    <h2 className="text-lg font-semibold">No scholarships in this view</h2>
                    <Button variant="link" onClick={() => { setSearch(""); setStatus("all"); setTab("all"); }}>Show all opportunities</Button>
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </main>
      <ScholarshipDetailModal scholarship={selected ?? null} open={!!selected}
        onOpenChange={open => { if (!open) setSelectedId(null); }} {...actions} />
    </div>
  );
};

export default Scholarships;
