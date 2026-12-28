import { useState } from 'react';
import { deadlineInfo } from "@/lib/scholarshipDeadline";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ExternalLink,
  Calendar,
  DollarSign,
  MapPin,
  GraduationCap,
  Globe,
  Clock,
  FileText,
  Target,
  Bookmark,
  Share2,
  Copy,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import PreApplyModal from './PreApplyModal';
import type { Scholarship } from "@/hooks/useScholarships";
import { MatchBadge, MatchSummary } from "./MatchSummary";

interface ScholarshipDetailModalProps {
  scholarship: Scholarship | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: (id: string, isSaved: boolean) => void;
  onAddToTracker?: (id: string) => void;
  isSaving?: boolean;
  isAddingToTracker?: boolean;
}

export const ScholarshipDetailModal = ({
  scholarship,
  open,
  onOpenChange,
  onSave,
  onAddToTracker,
  isSaving,
  isAddingToTracker,
}: ScholarshipDetailModalProps) => {
  const [preApplyModalOpen, setPreApplyModalOpen] = useState(false);
  
  if (!scholarship) return null;

  const formatAmount = (amount: number | null) => {
    if (!amount) return 'Amount varies';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const deadline = deadlineInfo(scholarship.deadline);

  const copyLink = () => {
    if (scholarship.link) {
      navigator.clipboard.writeText(scholarship.link);
      toast.success('Link copied to clipboard');
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: scholarship.title,
          text: `Check out this scholarship: ${scholarship.title}`,
          url: scholarship.link || window.location.href,
        });
      } catch {
        copyLink();
      }
    } else {
      copyLink();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92dvh] overflow-y-auto gap-0 flex flex-col p-0">
        {/* Header with gradient */}
        <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-3 sm:p-6 sm:pb-4">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <DialogHeader className="relative">
            <DialogDescription className="sr-only">Review the listing, requirements and profile checks.</DialogDescription>
            <div className="flex flex-col items-start justify-between gap-2 pr-5 text-left sm:flex-row">
              <div className="flex-1">
                <Badge variant="secondary" className="mb-2">
                  {scholarship.category || 'General'}
                </Badge>
                <DialogTitle className="text-xl md:text-2xl font-bold leading-tight">
                  {scholarship.title}
                </DialogTitle>
                {scholarship.source_name && (
                  <p className="text-muted-foreground mt-1">
                    by {scholarship.source_name}
                  </p>
                )}
              </div>
              
              <MatchBadge match={scholarship.match} />
            </div>
          </DialogHeader>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            <Card className="bg-background/80 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Award</p>
                  <p className="font-semibold text-sm">{formatAmount(scholarship.amount)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className={`bg-background/80 backdrop-blur-sm ${deadline.urgent ? 'border-red-500/50' : ''}`}>
              <CardContent className="p-3 flex items-center gap-2">
                <Calendar className={`h-4 w-4 ${deadline.urgent ? 'text-red-600' : 'text-blue-600'}`} />
                <div>
                  <p className="text-xs text-muted-foreground">Deadline</p>
                  <p className="font-semibold text-sm">
                    {deadline.label}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-background/80 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-purple-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-semibold text-sm">{scholarship.location || 'Global'}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-background/80 backdrop-blur-sm">
              <CardContent className="p-3 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-amber-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="font-semibold text-sm">{scholarship.category || 'General'}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="min-h-[12rem] flex-1 overflow-y-auto">
          <Tabs defaultValue="overview" className="p-3 sm:p-6 sm:pt-2">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="requirements">Requirements</TabsTrigger>
              <TabsTrigger value="eligibility">Checks</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4 mt-4">
              {scholarship.description && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Description
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {scholarship.description}
                  </p>
                </div>
              )}

              <Separator />

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Key Dates
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Application Deadline:</span>
                      <span className="font-medium">{deadline.date}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Source
                  </h4>
                  <div className="space-y-2 text-sm">
                    {scholarship.source_name && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Provider:</span>
                        <span className="font-medium">{scholarship.source_name}</span>
                      </div>
                    )}
                    {scholarship.source_url && (
                      <a 
                        href={scholarship.source_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1"
                      >
                        Visit official website
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="requirements" className="space-y-4 mt-4">
              {scholarship.requirements ? (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Application Requirements
                  </h4>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {scholarship.requirements}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No additional requirements text provided.</p>
                  <p className="text-sm">Visit the official website for detailed requirements.</p>
                </div>
              )}

              {(scholarship.min_gpa != null || scholarship.min_age != null || scholarship.max_age != null) && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-semibold mb-3">Academic & Age Requirements</h4>
                    <div className="grid grid-cols-3 gap-4">
                      {scholarship.min_gpa != null && (
                        <Card>
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold text-primary">{scholarship.min_gpa}</p>
                            <p className="text-xs text-muted-foreground">Minimum GPA</p>
                          </CardContent>
                        </Card>
                      )}
                      {scholarship.min_age != null && (
                        <Card>
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold text-primary">{scholarship.min_age}+</p>
                            <p className="text-xs text-muted-foreground">Minimum Age</p>
                          </CardContent>
                        </Card>
                      )}
                      {scholarship.max_age != null && (
                        <Card>
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold text-primary">{scholarship.max_age}</p>
                            <p className="text-xs text-muted-foreground">Maximum Age</p>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="eligibility" className="space-y-4 mt-4">
              <MatchSummary match={scholarship.match} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer Actions */}
        <div className="border-t p-4 bg-muted/30">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex gap-2">
              <Button variant="outline" size="icon" aria-label="Share scholarship" onClick={share}>
                <Share2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" aria-label="Copy application link" disabled={!scholarship.link} onClick={copyLink}>
                <Copy className="h-4 w-4" />
              </Button>
              {onSave && (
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
                    <Bookmark className={`h-4 w-4 ${scholarship.isSaved ? 'fill-current text-primary' : ''}`} />
                  )}
                </Button>
              )}
            </div>
            <div className="flex-1 flex flex-wrap gap-2 sm:justify-end">
              {onAddToTracker && !scholarship.isApplied && (
                <Button 
                  variant="outline"
                  onClick={() => onAddToTracker(scholarship.id)}
                  disabled={isAddingToTracker}
                >
                  {isAddingToTracker ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Add to Tracker
                </Button>
              )}
              {scholarship.link ? (
                <Button 
                  className="flex-1 sm:flex-initial bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                  onClick={() => setPreApplyModalOpen(true)}
                >
                  Apply Now
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button disabled className="flex-1 sm:flex-initial">
                  No Application Link
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
      
      <PreApplyModal
        open={preApplyModalOpen}
        onOpenChange={setPreApplyModalOpen}
        scholarshipTitle={scholarship.title}
        scholarshipLink={scholarship.link}
        match={scholarship.match}
      />
    </Dialog>
  );
};
