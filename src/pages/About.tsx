import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <>
      <Header />
      <main className="frame py-12 sm:py-20">
        <section className="grid items-center gap-9 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="kicker mb-5">About Grantly</p>
            <h1 className="display text-5xl sm:text-6xl">A clearer path to <em className="text-primary">student funding.</em></h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
              A student might find a scholarship in September, need a reference by November and apply in January.
              Grantly keeps the award, the requirements and the deadline together through each step.
            </p>
            <Button className="mt-7 rounded-full px-6" asChild><a href="/#directory">Explore scholarships <ArrowRight /></a></Button>
          </div>
          <img src="/images/courtyard.jpg" alt="A university courtyard in late afternoon light" className="aspect-[5/4] w-full rounded-3xl object-cover" />
        </section>
        <section className="mx-auto mt-16 max-w-3xl space-y-5 text-lg leading-relaxed text-muted-foreground">
          <h2 className="section-title text-foreground">Where the information comes from</h2>
          <p>The public directory checks selected university pages daily. Each listing takes you to the university for current rules, deadlines and instructions. A missing deadline means you need to check the source.</p>
          <p>In your account, Grantly compares available profile details with the listed criteria. You can review each check before deciding whether to apply. The scholarship provider makes the decision.</p>
          <Link to="/features" className="inline-flex items-center gap-2 font-bold text-primary">See how the tools work <ArrowRight size={17}/></Link>
        </section>
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
