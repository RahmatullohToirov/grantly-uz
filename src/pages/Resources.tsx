import { useState } from "react";
import DashboardHeader from "@/components/DashboardHeader";
import ChatBot from "@/components/ChatBot";
import { useSearchParams } from "react-router-dom";
import { 
  Sparkles,
  Eye,
  Scale,
  PenTool,
  Calendar,
  Brain,
  Calculator,
  Search
} from "lucide-react";
import AIApplicationAdviser from "@/components/tools/AIApplicationAdviser";
import ScholarshipComparisonTool from "@/components/tools/ScholarshipComparisonTool";
import AIEssayBuilder from "@/components/tools/AIEssayBuilder";
import ApplicationTracker from "@/components/tools/ApplicationTracker";
import EssayAnalyzer from "@/components/tools/EssayAnalyzer";
import GPACalculator from "@/components/tools/GPACalculator";
import ScholarshipFinder from "@/components/tools/ScholarshipFinder";
import ScholarshipShadowMode from "@/components/tools/ScholarshipShadowMode";

const Resources = () => {
  const [params, setParams] = useSearchParams();
  const [openTool, selectTool] = useState<string | null>(params.get("tool") === "tracker" ? "tracker" : null);
  function setOpenTool(tool: string | null) {
    selectTool(tool);
    if (!tool && params.has("tool")) setParams({}, { replace: true });
  }

  const quickTools = [
    { name: "AI Application Adviser", description: "Chat with AI for guidance", icon: Sparkles, toolKey: "adviser" },
    { name: "Scholarship Shadow Mode", description: "Rehearse applications privately", icon: Eye, toolKey: "shadow-mode" },
    { name: "Scholarship Comparison", description: "Compare scholarships side-by-side", icon: Scale, toolKey: "comparison" },
    { name: "AI Essay Builder", description: "Build compelling essays", icon: PenTool, toolKey: "essay-builder" },
    { name: "Application Tracker", description: "Track deadlines and progress", icon: Calendar, toolKey: "tracker" },
    { name: "Essay Analyzer", description: "AI-powered essay feedback", icon: Brain, toolKey: "essay-analyzer" },
    { name: "GPA Calculator", description: "Calculate and convert grades", icon: Calculator, toolKey: "gpa" },
    { name: "Scholarship Finder", description: "Personalized recommendations", icon: Search, toolKey: "finder" },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardHeader />
      <main className="frame py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="route-title mb-3">Resources</h1>
          <p className="text-muted-foreground">
            Compare scholarships, work on essays and manage your applications.
          </p>
        </div>

        {/* Quick Tools */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-6">Application tools</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {quickTools.map((tool, index) => (
              <button key={tool.toolKey} onClick={() => setOpenTool(tool.toolKey)}
                className="paper text-left transition hover:border-primary/40 hover:shadow-soft">
                <span className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-accent text-primary"><tool.icon size={20} /></span>
                <strong className="block text-lg tracking-tight">{tool.name}</strong>
                <span className="mt-1 block text-sm text-muted-foreground">{tool.description}</span>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Tool Dialogs */}
      <AIApplicationAdviser open={openTool === "adviser"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <ScholarshipShadowMode open={openTool === "shadow-mode"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <ScholarshipComparisonTool open={openTool === "comparison"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <AIEssayBuilder open={openTool === "essay-builder"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <ApplicationTracker open={openTool === "tracker"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <EssayAnalyzer open={openTool === "essay-analyzer"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <GPACalculator open={openTool === "gpa"} onOpenChange={(open) => !open && setOpenTool(null)} />
      <ScholarshipFinder open={openTool === "finder"} onOpenChange={(open) => !open && setOpenTool(null)} />
      
      <ChatBot />
    </div>
  );
};

export default Resources;
