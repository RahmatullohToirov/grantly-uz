import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import { Mail, Plus } from "lucide-react";

const questions = [
  ["How do I report a listing that has changed?", "Email the scholarship title and the official university link. For deadlines or eligibility questions, contact the provider directly."],
  ["How often does the directory change?", "Grantly checks selected university pages daily. If a source is unavailable, its last successful results stay visible. Confirm dates with the university before applying."],
  ["Where are my bookmarks?", "Choose Saved on this device in the university directory. Those bookmarks belong to the browser you used. Scholarships saved in the account catalog appear in your Saved tab."],
  ["What does a match mean?", "A match means the available structured criteria agree with your profile. Read the full scholarship rules for exceptions and additional requirements."],
  ["Can I explore before signing up?", "Yes. Search university listings, try a sample match or download a published deadline without an account. Sign in to compare profile details and track applications."],
];

export default function Contact() {
  return (
    <>
      <Header />
      <main className="frame grid gap-10 py-12 lg:grid-cols-[2fr_3fr] lg:py-24">
        <div>
          <p className="kicker mb-5">Contact</p>
          <h1 className="display text-5xl sm:text-6xl">How can we help?</h1>
          <p className="my-5 max-w-sm leading-relaxed text-muted-foreground">For a question about your account or a correction to a listing, email Grantly. Leave out passwords and private documents.</p>
          <a className="inline-flex items-center gap-3 rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground" href="mailto:info@grantly.uz"><Mail size={18}/> info@grantly.uz</a>
        </div>
        <section className="paper">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">Common questions</h2>
          {questions.map(([title, answer]) => <details key={title} className="group border-t py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">{title}<Plus className="shrink-0 group-open:rotate-45" size={19}/></summary>
            <p className="mt-3 leading-relaxed text-muted-foreground">{answer}</p>
          </details>)}
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
