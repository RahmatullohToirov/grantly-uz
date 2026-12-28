import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface DashboardStats {
  saved: number;
  inProgress: number;
  accepted: number;
  rejected: number;
  successRate: number;
}

export interface TrackedScholarship {
  id: string;
  scholarship_id: string;
  title: string;
  deadline: string | null;
  amount: number | null;
  status: string;
  notes: string | null;
}

export const useDashboardStats = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['dashboard-stats', user?.id],
    queryFn: async (): Promise<DashboardStats> => {
      if (!user) return { saved: 0, inProgress: 0, accepted: 0, rejected: 0, successRate: 0 };

      // Get saved scholarships count
      const { count: savedCount } = await supabase
        .from('user_favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Get applications by status
      const { data: applications } = await supabase
        .from('user_applications')
        .select('status')
        .eq('user_id', user.id);

      const inProgress = applications?.filter(a => 
        a.status === 'Applied' || a.status === 'in_progress' || a.status === 'In Progress'
      ).length || 0;
      
      const accepted = applications?.filter(a => 
        a.status === 'accepted' || a.status === 'Accepted'
      ).length || 0;
      
      const rejected = applications?.filter(a => 
        a.status === 'rejected' || a.status === 'Rejected'
      ).length || 0;

      const totalDecided = accepted + rejected;
      const successRate = totalDecided > 0 ? Math.round((accepted / totalDecided) * 100) : 0;

      return {
        saved: savedCount || 0,
        inProgress,
        accepted,
        rejected,
        successRate
      };
    },
    enabled: !!user
  });
};

export const useTrackedScholarships = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['tracked-scholarships', user?.id],
    queryFn: async (): Promise<TrackedScholarship[]> => {
      if (!user) return [];

      // Get applications with scholarship details
      const { data: applications } = await supabase
        .from('user_applications')
        .select(`
          id,
          scholarship_id,
          status,
          notes,
          scholarships (
            title,
            deadline,
            amount,
            category,
            location,
            description
          )
        `)
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false })
        .limit(5);

      if (!applications) return [];

      return applications.map(app => {
        const scholarship = app.scholarships as unknown as {
          title: string;
          deadline: string | null;
          amount: number | null;
          category: string | null;
          location: string | null;
          description: string | null;
        };

        return {
          id: app.id,
          scholarship_id: app.scholarship_id,
          title: scholarship?.title || 'Unknown Scholarship',
          deadline: scholarship?.deadline,
          amount: scholarship?.amount,
          status: app.status || 'Applied',
          notes: app.notes
        };
      });
    },
    enabled: !!user
  });
};

export const useSaveScholarship = () => {
  const { user } = useAuth();

  const saveScholarship = async (scholarshipId: string) => {
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('user_favorites')
      .insert({
        user_id: user.id,
        scholarship_id: scholarshipId
      });

    if (error) throw error;
  };

  return { saveScholarship };
};
