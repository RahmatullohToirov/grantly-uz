import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import SignUpModal from "@/components/auth/SignUpModal";
import { Bookmark, Calendar, FileText, ListChecks, Search, Columns2 } from "lucide-react";

const features = [
  [Search, "Search university listings", "Explore funding by keyword, institution or deadline. Follow the university link to confirm each award."],
  [Bookmark, "Keep a shortlist", "Bookmark public listings in this browser. Save scholarships from your account catalog to your dashboard."],
  [ListChecks, "Check your profile", "Compare the criteria on an award with your education, field of study and GPA. Review missing details and possible conflicts."],
  [Calendar, "Plan around deadlines", "Download calendar events where universities list an exact date. See saved and tracked deadlines in your account."],
  [Columns2, "Compare options", "Use the comparison tool to check up to four scholarships side by side, including amounts, dates and listed criteria."],
  [FileText, "Organize applications", "Review recent applications, update your academic profile and find your supporting documents in one workspace."],
] as const;

export default function Features() {
  return (
    <>
      <Header />
      <main className="frame py-12 md:py-20">
        <p className="kicker mb-4">Grantly tools</p>
        <h1 className="display max-w-3xl text-5xl md:text-6xl">Find funding and keep your <em className="text-primary">applications in order.</em></h1>
        <section className="my-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([Icon, title, description]) => <article key={title} className="paper">
            <Icon size={23} className="mb-6 text-primary" />
            <h2 className="paper-title">{title}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>
          </article>)}
        </section>
        <div className="flex flex-wrap items-center gap-3">
          <SignUpModal><Button className="rounded-full px-6">Create a free account</Button></SignUpModal>
          <Button asChild variant="outline" className="rounded-full px-6"><a href="/#directory">Browse without signing in</a></Button>
        </div>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
