import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface MemberWithProfile {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  member_id: string | null;
  created_at: string;
}

export interface LoanWithMember {
  id: string;
  user_id: string;
  amount: number;
  term_months: number;
  interest_rate: number;
  total_amount: number;
  monthly_payment: number;
  balance: number;
  status: string;
  purpose: string | null;
  applied_at: string;
  approved_at: string | null;
  disbursed_at: string | null;
  loan_product_id: string;
  profiles?: MemberWithProfile;
  loan_products?: { name: string };
}

export interface LoanProduct {
  id: string;
  name: string;
  description: string | null;
  min_amount: number;
  max_amount: number;
  interest_rate: number;
  max_term_months: number;
  processing_fee_percent: number | null;
  is_active: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface FinancialSummary {
  totalMembers: number;
  totalSavings: number;
  totalLoansActive: number;
  totalLoansAmount: number;
  totalLoanBalance: number;
  pendingLoans: number;
}

export const useIsAdmin = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["isAdmin", user?.id],
    queryFn: async () => {
      if (!user?.id) return false;
      
      const { data, error } = await supabase
        .rpc('has_role', { _user_id: user.id, _role: 'admin' });
      
      if (error) {
        console.error("Error checking admin status:", error);
        return false;
      }
      
      return data ?? false;
    },
    enabled: !!user?.id,
  });
};

export const useAllMembers = () => {
  return useQuery({
    queryKey: ["allMembers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as MemberWithProfile[];
    },
  });
};

export const useAllLoans = () => {
  return useQuery({
    queryKey: ["allLoans"],
    queryFn: async () => {
      // Fetch loans
      const { data: loansData, error: loansError } = await supabase
        .from("loans")
        .select(`*, loan_products(name)`)
        .order("applied_at", { ascending: false });
      
      if (loansError) throw loansError;
      
      // Fetch profiles for each loan
      const userIds = [...new Set(loansData.map(l => l.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", userIds);
      
      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) ?? []);
      
      return loansData.map(loan => ({
        ...loan,
        profiles: profilesMap.get(loan.user_id),
      })) as LoanWithMember[];
    },
  });
};

export const usePendingLoans = () => {
  return useQuery({
    queryKey: ["pendingLoans"],
    queryFn: async () => {
      // Fetch pending loans
      const { data: loansData, error: loansError } = await supabase
        .from("loans")
        .select(`*, loan_products(name)`)
        .eq("status", "pending")
        .order("applied_at", { ascending: true });
      
      if (loansError) throw loansError;
      
      // Fetch profiles for each loan
      const userIds = [...new Set(loansData.map(l => l.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", userIds);
      
      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) ?? []);
      
      return loansData.map(loan => ({
        ...loan,
        profiles: profilesMap.get(loan.user_id),
      })) as LoanWithMember[];
    },
  });
};

export const useUpdateLoanStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      loanId, 
      status, 
      disbursedAt 
    }: { 
      loanId: string; 
      status: "approved" | "rejected" | "active" | "pending";
      disbursedAt?: string;
    }) => {
      const updateData: Record<string, unknown> = { 
        status,
        ...(status === "approved" && { approved_at: new Date().toISOString() }),
        ...(disbursedAt && { disbursed_at: disbursedAt }),
      };
      
      const { error } = await supabase
        .from("loans")
        .update(updateData)
        .eq("id", loanId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allLoans"] });
      queryClient.invalidateQueries({ queryKey: ["pendingLoans"] });
    },
  });
};

export const useAllLoanProducts = () => {
  return useQuery({
    queryKey: ["allLoanProducts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("loan_products")
        .select("*")
        .order("name");
      
      if (error) throw error;
      return data as LoanProduct[];
    },
  });
};

export const useUpdateLoanProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      id, 
      ...updates 
    }: Partial<LoanProduct> & { id: string }) => {
      const { error } = await supabase
        .from("loan_products")
        .update(updates)
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allLoanProducts"] });
      queryClient.invalidateQueries({ queryKey: ["loanProducts"] });
    },
  });
};

export const useCreateLoanProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (product: Omit<LoanProduct, "id" | "created_at" | "updated_at">) => {
      const { error } = await supabase
        .from("loan_products")
        .insert(product);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allLoanProducts"] });
      queryClient.invalidateQueries({ queryKey: ["loanProducts"] });
    },
  });
};

export const useFinancialSummary = () => {
  return useQuery({
    queryKey: ["financialSummary"],
    queryFn: async () => {
      // Get member count
      const { count: memberCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });
      
      // Get total savings
      const { data: savingsData } = await supabase
        .from("savings_accounts")
        .select("balance");
      
      const totalSavings = savingsData?.reduce((sum, acc) => sum + Number(acc.balance), 0) ?? 0;
      
      // Get loan stats
      const { data: loansData } = await supabase
        .from("loans")
        .select("amount, balance, status");
      
      const activeLoans = loansData?.filter(l => l.status === "active") ?? [];
      const pendingLoans = loansData?.filter(l => l.status === "pending") ?? [];
      
      return {
        totalMembers: memberCount ?? 0,
        totalSavings,
        totalLoansActive: activeLoans.length,
        totalLoansAmount: activeLoans.reduce((sum, l) => sum + Number(l.amount), 0),
        totalLoanBalance: activeLoans.reduce((sum, l) => sum + Number(l.balance), 0),
        pendingLoans: pendingLoans.length,
      } as FinancialSummary;
    },
  });
};

export const useAssignAdminRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: userId, role: "admin" });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
};
