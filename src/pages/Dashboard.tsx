import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardHeader from "@/components/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import ChatBot from "@/components/ChatBot";
import { 
  useDashboardStats, 
  useTrackedScholarships,
} from "@/hooks/useDashboardData";
import { MatchBadge } from "@/components/MatchSummary";
import { useToggleSaveScholarship, useScholarships, suggestions } from "@/hooks/useScholarships";
import { useProfileCompleteness } from "@/hooks/useProfileCompleteness";
import { useProfile } from "@/hooks/useProfile";
import { DeadlineCalendar } from "@/components/DeadlineCalendar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowRight, ArrowUpRight, Bookmark, CalendarDays, FileText, GraduationCap, Loader2, Mail, Users, X } from "lucide-react";
import { deadlineInfo } from "@/lib/scholarshipDeadline";

const Dashboard = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: trackedScholarships, isLoading: trackedLoading } = useTrackedScholarships();
  const { data: listings = [], isLoading: recommendationsLoading, isError: recommendationsError } = useScholarships();
  const recommendations = suggestions(listings);
  const toggleSave = useToggleSaveScholarship();
  const completeness = useProfileCompleteness();
  const [sendingVerification, setSendingVerification] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const isEmailVerified = user?.email_confirmed_at !== null;

  // Get display name from profile or fallback to user metadata
  const displayName = profile?.full_name || 
    (user?.user_metadata?.first_name 
      ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}`.trim() 
      : 'Student');

  const handleSendVerificationEmail = async () => {
    if (!user?.email) return;
    setSendingVerification(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });
      if (error) throw error;
      toast.success('Verification email sent! Check your inbox and spam folder.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send verification email');
    } finally {
      setSendingVerification(false);
    }
  };

  const metrics = [
    ["Saved", stats?.saved], ["In progress", stats?.inProgress],
    ["Accepted", stats?.accepted], ["Decisions received", stats ? stats.accepted + stats.rejected : undefined],
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      
      {/* Email Verification Banner */}
      {!isEmailVerified && !bannerDismissed && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800">
          <div className="container mx-auto px-6 py-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-full">
                  <Mail className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Please verify your email address
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    Verify your email to receive notifications and unlock all features
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                  onClick={handleSendVerificationEmail}
                  disabled={sendingVerification}
                >
                  {sendingVerification ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Resend Email'
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50 p-1 h-auto"
                  aria-label="Dismiss verification notice" onClick={() => setBannerDismissed(true)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <main className="frame space-y-6 py-7 sm:py-10">
        <div className="welcome">
          <img src="/images/courtyard.jpg" alt="" />
          <p className="kicker mb-3">Student dashboard</p>
          <h1 className="max-w-[90%] break-words sm:max-w-[65%]">
            {displayName === "Student" ? "Welcome back" : "Welcome back, " + displayName.trim().split(/\s+/)[0]}
          </h1>
          <Button className="mt-6 rounded-full bg-white px-5 font-bold text-[#10372e] hover:bg-[#e4f3e8]" asChild>
            <Link to="/scholarships">Find scholarships <ArrowRight /></Link>
          </Button>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-4">
          {metrics.map(([label, value]) => (
            <div className="metric bg-card" key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-3xl font-bold tabular-nums">{statsLoading ? "…" : value ?? "—"}</dd>
            </div>
          ))}
        </dl>
        <div className="grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="min-w-0 space-y-6">
            <section className="paper">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="paper-title">Scholarships to explore</h2>
                <Link className="inline-flex items-center gap-1 text-sm font-bold text-primary" to="/scholarships?tab=suggested">View suggestions <ArrowRight size={15}/></Link>
              </div>
              <p className="mb-2 text-sm text-muted-foreground">Based on the criteria shared by scholarship providers.</p>
              {recommendationsLoading ? <Skeleton className="mt-5 h-36" /> : recommendationsError ?
                <p role="alert" className="py-4">Suggestions could not load. <Link className="underline" to="/scholarships">Open scholarships</Link></p> :
                <ul className="divide-y">
                  {recommendations.slice(0, 4).map(rec => (
                    <li key={rec.id} className="flex items-start gap-3 py-5 last:pb-1">
                      <div className="min-w-0 flex-1">
                        <p className="mb-1 text-sm text-muted-foreground">{rec.source_name || rec.location || "Scholarship"}</p>
                        <h3 className="break-words text-lg font-bold tracking-tight"><Link className="hover:underline" to={"/scholarships?award=" + encodeURIComponent(rec.id)}>{rec.title}</Link></h3>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <MatchBadge match={rec.match} />
                          {rec.deadline && <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><CalendarDays size={15}/>{deadlineInfo(rec.deadline).date}</span>}
                        </div>
                      </div>
                      <Button variant="outline" size="icon" className="shrink-0 rounded-full" aria-label={"Save " + rec.title}
                        disabled={toggleSave.isPending} onClick={() => toggleSave.mutate({ scholarshipId: rec.id, isSaved: false })}><Bookmark /></Button>
                    </li>
                  ))}
                  {!recommendations.length && <li className="pt-4 text-muted-foreground">No new suggestions. <Link className="text-primary underline" to="/scholarships?tab=universities">Explore university listings</Link></li>}
                </ul>}
            </section>

            <section className="paper">
              <h2 className="paper-title">Recent applications</h2>
              {trackedLoading ? <Skeleton className="mt-5 h-24" /> : trackedScholarships?.length ?
                <ul className="mt-2 divide-y">{trackedScholarships.map(item => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div className="min-w-0">
                      <h3 className="break-words font-bold">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{deadlineInfo(item.deadline).date}</p>
                    </div>
                    <span className="rounded-lg bg-accent px-3 py-1.5 text-sm font-bold">{item.status}</span>
                  </li>
                ))}</ul> : <p className="mt-2 text-muted-foreground">Select Track on a scholarship to see your applications here.</p>}
              <Link className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary" to="/resources?tool=tracker">Open application tracker <ArrowUpRight size={16} /></Link>
            </section>
          </div>
          <div className="min-w-0 space-y-6">
            <DeadlineCalendar />
            <section className="paper">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="paper-title">Your profile</h2><span className="font-bold text-primary">{completeness.percentage}%</span>
              </div>
              <Progress aria-label="Profile completeness" value={completeness.percentage} className="my-4 h-2" />
              <p className="text-sm text-muted-foreground">
                {completeness.isComplete ? "Keep your academic details up to date." : "Add your study details to compare more requirements."}
              </p>
              <Link to="/profile" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Edit profile <ArrowRight size={15} /></Link>
            </section>
            <nav aria-label="Shortcuts" className="paper grid gap-4 text-[15px] font-bold">
              <Link to="/scholarships?tab=saved" className="flex items-center gap-3"><Bookmark size={18}/>Saved scholarships</Link>
              <Link to="/scholarships?tab=universities" className="flex items-center gap-3"><GraduationCap size={18}/>University listings</Link>
              <Link to="/profile" className="flex items-center gap-3"><FileText size={18}/>Profile and documents</Link>
              <Link to="/mentor-matching" className="flex items-center gap-3"><Users size={18}/>Find a mentor</Link>
            </nav>
          </div>
        </div>
      </main>
      <ChatBot />
    </div>
  );
}
export default Dashboard;
