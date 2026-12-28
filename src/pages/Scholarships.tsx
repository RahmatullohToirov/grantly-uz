import { useState } from "react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { 
  Search, 
  BookmarkIcon, 
  MapPinIcon, 
  CalendarIcon, 
  DollarSignIcon,
  GraduationCapIcon,
  Loader2,
  CheckCircle2,
  Clock,
  Eye,
  TrendingUp,
  Globe,
} from "lucide-react";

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
  const formatAmount = (amount: number | null) => {
    if (!amount) return 'Varies';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getTags = (scholarship: Scholarship): string[] => {
    const tags: string[] = [];
    if (scholarship.category) tags.push(scholarship.category);
    if (scholarship.location) tags.push(scholarship.location);
    return tags.slice(0, 3);
  };

  const deadline = deadlineInfo(scholarship.deadline);
  const isUrgent = deadline.urgent;

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/30 overflow-hidden">
      {/* Urgency Banner */}
      {isUrgent && (
        <div className="bg-gradient-to-r from-red-500 to-orange-500 px-4 py-1.5 text-white text-sm font-medium flex items-center gap-2">
          <Clock className="h-4 w-4" />
          {deadline.label}
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              {scholarship.isSaved && (
                <BookmarkIcon className="h-4 w-4 text-primary fill-current flex-shrink-0" />
              )}
              <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                {scholarship.title}
              </CardTitle>
            </div>
            <CardDescription className="text-sm text-muted-foreground flex items-center gap-1">
              <Globe className="h-3 w-3" />
              {scholarship.source_name || 'Scholarship Provider'}
            </CardDescription>
          </div>
          
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {scholarship.description || 'No description available. Click to view details.'}
        </p>
        
        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {getTags(scholarship).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          <MatchBadge match={scholarship.match} />
        </div>
        
        {/* Key Info Grid */}
        <div className="grid grid-cols-1 min-[460px]:grid-cols-2 gap-3 p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-green-100 dark:bg-green-900/30">
              <DollarSignIcon className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Award</p>
              <p className="text-sm font-semibold">{formatAmount(scholarship.amount)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-md ${isUrgent ? 'bg-red-100 dark:bg-red-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
              <CalendarIcon className={`h-3.5 w-3.5 ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Deadline</p>
              <p className={`text-sm font-semibold ${isUrgent ? 'text-red-600 dark:text-red-400' : ''}`}>
                {deadline.date}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-purple-100 dark:bg-purple-900/30">
              <MapPinIcon className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="text-sm font-semibold">{scholarship.location || 'Global'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-amber-100 dark:bg-amber-900/30">
              <GraduationCapIcon className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Category</p>
              <p className="text-sm font-semibold">{scholarship.category || 'General'}</p>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 pt-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => onViewDetails(scholarship)}
          >
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            aria-label={scholarship.isSaved ? "Unsave scholarship" : "Save scholarship"}
            onClick={() => onSave(scholarship.id, scholarship.isSaved)}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BookmarkIcon className={`h-4 w-4 ${scholarship.isSaved ? 'fill-current text-primary' : ''}`} />
            )}
          </Button>
          {!scholarship.isApplied ? (
            <Button 
              onClick={() => onAddToTracker(scholarship.id)}
              disabled={isAddingToTracker}
              className="flex-1 bg-gradient-to-r from-primary to-primary/80"
            >
              {isAddingToTracker ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TrendingUp className="mr-2 h-4 w-4" />}
              Track
            </Button>
          ) : (
            <Badge variant="outline" className="flex items-center px-3 py-2">
              <CheckCircle2 className="h-4 w-4 mr-1 text-green-600" />
              Tracked
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const Scholarships = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState("all");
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
      <main className="container mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold">Scholarship opportunities</h1>
        <p className="mt-2 text-muted-foreground">
          Compare your profile with listed criteria. Open a scholarship to see what matched and what to verify.
        </p>
        <div className="my-6 flex flex-col gap-3 sm:flex-row">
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
        </div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
            {tabs.map(t => <TabsTrigger key={t.id} value={t.id} className="px-1">{t.label}</TabsTrigger>)}
          </TabsList>
          {tabs.map(t => {
            const rows = t.rows.filter(showStatus);
            return (
              <TabsContent key={t.id} value={t.id} className="mt-5 space-y-4">
                {t.id === "suggested" && <p className="text-sm text-muted-foreground">Up to five unsaved, untracked listings without a known mismatch. Browse all opportunities to see every result.</p>}
                {t.id === "deadlines" && <p className="text-sm text-muted-foreground">Deadlines from today through the next 30 days.</p>}
                {query.isLoading ? <Skeleton className="h-56 w-full" /> : query.isError ? (
                  <div role="alert">Unable to load scholarships. <Button variant="link" onClick={() => query.refetch()}>Retry</Button></div>
                ) : rows.length ? rows.map(s => (
                  <ScholarshipCard key={s.id} scholarship={s} {...actions} onViewDetails={item => setSelectedId(item.id)} />
                )) : (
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
