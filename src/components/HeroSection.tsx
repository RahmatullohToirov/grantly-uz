import { useState } from "react";
import { Search } from "lucide-react";
import SampleMatch from "./SampleMatch";
import { Button } from "./ui/button";

export default function HeroSection({ onSearch }: { onSearch: (term: string) => void }) {
  const [keyword, setKeyword] = useState("");
  return (
    <section className="frame intro" aria-labelledby="intro-title">
      <div className="min-w-0">
        <span className="kicker">Scholarship search</span>
        <h1 className="display" id="intro-title">Scholarships for<br />your <em>next chapter.</em></h1>
        <p className="hero-copy">Explore university funding, check the requirements and keep track of applications in one place.</p>
        <form className="hero-search" role="search" onSubmit={event => { event.preventDefault(); onSearch(keyword); }}>
          <Search className="hidden h-5 w-5 shrink-0 text-muted-foreground min-[380px]:block" aria-hidden="true" />
          <input type="search" aria-label="Find a university scholarship" placeholder="Subject or university" value={keyword}
            onChange={e => setKeyword(e.target.value)} />
          <Button type="submit" className="h-11 rounded-full px-5 text-[15px] font-bold sm:px-7">Search</Button>
        </form>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span>Try</span>
          {["Engineering", "Postgraduate", "Australia"].map(term => (
            <button key={term} type="button" className="font-bold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              onClick={() => { setKeyword(term); onSearch(term); }}>{term}</button>
          ))}
        </div>
      </div>
      <div className="hero-photo">
        <div className="rays" aria-hidden="true" />
        <img src="/images/scholar.jpg" alt="A student carrying books past the arches of a university library" width="1536" height="1024" />
        <SampleMatch />
      </div>
    </section>
  );
}
