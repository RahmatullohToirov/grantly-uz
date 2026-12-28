import Header from "@/components/Header";
import UniversityDirectory from "@/components/UniversityDirectory";
import Footer from "@/components/Footer";
import SignUpModal from "@/components/auth/SignUpModal";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import ChatBot from "@/components/ChatBot";

const steps = [
  ["Find an award", "Search the directory by subject or university. Open the official page to check funding, eligibility and dates."],
  ["Compare requirements", "With an account, compare your profile against structured scholarship criteria and see which details need review."],
  ["Plan your application", "Add published dates to your calendar. Keep the opportunities you’re tracking in your account together on the dashboard."],
];

export default function Index() {
  return (
    <>
      <Header />
      <main>
        <UniversityDirectory home />
        <section id="how" className="frame grid items-center gap-10 py-16 md:grid-cols-2 lg:gap-24 lg:py-24">
          <img src="/images/courtyard.jpg" className="h-full max-h-[540px] w-full rounded-3xl object-cover" width="1672" height="941"
            loading="lazy" alt="A stone arch opening onto a university courtyard" />
          <div>
            <p className="kicker">How it works</p>
            <h2 className="section-title my-4">From search to submission</h2>
            <ol className="divide-y">
              {steps.map(([title, description], i) => <li key={title} className="flex gap-5 py-5">
                <span aria-hidden="true" className="display text-2xl italic text-primary">0{i + 1}</span>
                <div><h3 className="text-lg font-bold">{title}</h3><p className="mt-1 text-muted-foreground">{description}</p></div>
              </li>)}
            </ol>
            <SignUpModal><Button className="mt-3 h-12 rounded-full px-6 text-base">Create a free account <ArrowRight /></Button></SignUpModal>
          </div>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
