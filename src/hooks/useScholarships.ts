import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useProfile } from "./useProfile";
import { checkRequirements, compareMatches, type Match } from "@/lib/scholarshipMatch";
import type { Tables } from "@/integrations/supabase/types";

type Listing = Tables<"scholarships">;
export type Scholarship = Listing & { isSaved: boolean; isApplied: boolean; match: Match };

// The list, saved tab and dashboard share a single user-scoped request pair.
// Fetch the saved rows through their foreign key to include past deadlines.
function useLibrary() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["scholarships", user?.id, "library"],
    enabled: !!user,
    queryFn: async () => {
      if (!user) throw new Error("Not authenticated");
      const [favorites, applications] = await Promise.all([
        supabase.from("user_favorites").select("scholarships(*)").eq("user_id", user.id),
        supabase.from("user_applications").select("scholarship_id").eq("user_id", user.id),
      ]);
      if (favorites.error) throw favorites.error;
      if (applications.error) throw applications.error;
      return {
        saved: favorites.data.flatMap(row => row.scholarships ? [row.scholarships] : []),
        tracked: applications.data.map(row => row.scholarship_id),
      };
    },
  });
}

function useListings(savedOnly: boolean, searchQuery = "") {
  const { user } = useAuth();
  const profile = useProfile();
  const library = useLibrary();
  const today = new Date().toISOString().slice(0, 10);
  const term = searchQuery.replace(/[(),"%_*]/g, " ").trim().toLowerCase();
  const catalog = useQuery({
    queryKey: ["scholarships", user?.id, "catalog", today, term],
    enabled: !!user && !savedOnly,
    queryFn: async ({ signal }) => {
      let query = supabase.from("scholarships").select("*")
        .or(`deadline.is.null,deadline.gte.${today}`).order("deadline", { ascending: true });
      if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`);
      const { data, error } = await query.abortSignal(signal);
      if (error) throw error;
      return data;
    },
  });

  const saved = library.data?.saved ?? [];
  const savedIds = new Set(saved.map(s => s.id));
  const tracked = new Set(library.data?.tracked);
  const rows = savedOnly ? saved.filter(s => !term ||
    [s.title, s.description, s.category].some(value => value?.toLowerCase().includes(term))) : catalog.data;
  const data: Scholarship[] | undefined = library.data && rows?.map(s => ({
    ...s,
    isSaved: savedIds.has(s.id),
    isApplied: tracked.has(s.id),
    match: checkRequirements(profile.data, s, today),
  }));
  return {
    data,
    isLoading: library.isLoading || profile.isLoading || (!savedOnly && catalog.isLoading),
    isError: library.isError || (!savedOnly && catalog.isError),
    refetch: () => Promise.all([library.refetch(), savedOnly ? undefined : catalog.refetch()]),
  };
}

export const useScholarships = (searchQuery?: string) => useListings(false, searchQuery);
export const useSavedScholarships = (searchQuery?: string) => useListings(true, searchQuery);

export function suggestions(listings: Scholarship[]) {
  return listings.filter(s => !s.isSaved && !s.isApplied && s.match.status !== "conflict")
    .sort(compareMatches).slice(0, 5);
}

export const useToggleSaveScholarship = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ scholarshipId, isSaved }: { scholarshipId: string; isSaved: boolean }) => {
      if (!user) throw new Error('Not authenticated');

      if (isSaved) {
        // Remove from favorites
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('scholarship_id', scholarshipId);
        if (error) throw error;
      } else {
        // Add to favorites
        const { error } = await supabase
          .from('user_favorites')
          .insert({
            user_id: user.id,
            scholarship_id: scholarshipId
          });
        if (error) throw error;
      }
    },
    onSuccess: (_, { isSaved }) => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      
      toast({
        title: isSaved ? "Removed from saved" : "Saved!",
        description: isSaved ? "Scholarship removed from your saved list" : "Scholarship added to your saved list"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  });
};

export const useAddApplication = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ scholarshipId, status = 'Applied' }: { scholarshipId: string; status?: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('user_applications')
        .insert({
          user_id: user.id,
          scholarship_id: scholarshipId,
          status
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['tracked-scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['user-applications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      
      toast({
        title: "Added to tracker!",
        description: "Scholarship added to your application tracker"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error?.message || "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  });
};
