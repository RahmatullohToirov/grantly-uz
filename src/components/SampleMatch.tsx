import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MatchSummary } from "./MatchSummary";
import { checkRequirements } from "@/lib/scholarshipMatch";

const example = { min_gpa: 3.5, eligible_fields: ["Computer Science"], eligible_education_levels: ["Undergraduate"] };
const options = [null, 3.2, 3.5, 3.9];

export default function SampleMatch() {
  const [gpa, setGpa] = useState<number | null>(3.2);
  const match = checkRequirements({ education_level: "Bachelor's Degree", field_of_study: "Computer Science", gpa }, example);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="xl" className="gap-2">
          <SlidersHorizontal className="h-4 w-4" /> Try a sample match
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] max-w-[min(32rem,94vw)] overflow-y-auto rounded-2xl p-5 sm:p-6">
        <DialogHeader className="text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Fictional example</p>
          <DialogTitle className="text-xl">Campus Computing Award</DialogTitle>
          <DialogDescription>
            A computer science undergraduate is comparing an award with a 3.5 GPA minimum. Change the sample GPA to see what changes.
          </DialogDescription>
        </DialogHeader>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Sample GPA</legend>
          <div className="flex flex-wrap gap-2">
            {options.map(n => (
              <Button key={n ?? "unknown"} type="button" size="sm" aria-pressed={gpa === n}
                variant={gpa === n ? "default" : "outline"} onClick={() => setGpa(n)}>
                {n ?? "Not shared"}
              </Button>
            ))}
          </div>
        </fieldset>
        <MatchSummary match={match} />
      </DialogContent>
    </Dialog>
  );
}
