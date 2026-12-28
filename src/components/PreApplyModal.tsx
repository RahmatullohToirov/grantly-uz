import { MatchSummary } from "./MatchSummary";
import type { Match } from "@/lib/scholarshipMatch";
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  ExternalLink,
  Sparkles,
  PenTool,
  Brain,
  Calendar,
  Calculator,
  Search,
  Scale,
} from 'lucide-react';

interface PreApplyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scholarshipTitle: string;
  scholarshipLink: string | null;
  match: Match;
}

export const PreApplyModal = ({
  open,
  onOpenChange,
  scholarshipTitle,
  scholarshipLink,
  match,
}: PreApplyModalProps) => {
  const quickTools = [
    { name: "AI Application Adviser", description: "Get personalized guidance", icon: Sparkles },
    { name: "AI Essay Builder", description: "Build compelling essays", icon: PenTool },
    { name: "Essay Analyzer", description: "Get AI-powered feedback", icon: Brain },
    { name: "Application Tracker", description: "Track your progress", icon: Calendar },
    { name: "GPA Calculator", description: "Calculate your grades", icon: Calculator },
    { name: "Scholarship Finder", description: "Find more matches", icon: Search },
    { name: "Scholarship Comparison", description: "Compare options", icon: Scale },
  ];

  const handleApplyNow = () => {
    if (scholarshipLink) {
      window.open(scholarshipLink, '_blank', 'noopener,noreferrer');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Before You Apply</DialogTitle>
          <DialogDescription>
            Review your profile match and prepare with our tools for{' '}
            <span className="font-medium text-foreground">{scholarshipTitle}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <MatchSummary match={match} />

          <Separator />

          {/* Quick Tools Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-primary" />
              <h4 className="font-semibold">Prepare with Our Tools</h4>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Use our quick access tools in the Resources page to strengthen your application before applying.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {quickTools.slice(0, 6).map((tool, idx) => (
                <Link 
                  key={idx} 
                  to="/resources"
                  className="flex items-center gap-2 p-2 rounded-lg border border-border hover:bg-muted/50 transition-colors text-sm"
                  onClick={() => onOpenChange(false)}
                >
                  <tool.icon className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
            <Link to="/resources" onClick={() => onOpenChange(false)}>
              <Button variant="link" className="mt-2 p-0 h-auto text-primary">
                View all tools in Resources →
              </Button>
            </Link>
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Go Back & Prepare
            </Button>
            {scholarshipLink ? (
              <Button 
                className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                onClick={handleApplyNow}
              >
                Apply Now
                <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button disabled className="flex-1">
                No Application Link
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PreApplyModal;
