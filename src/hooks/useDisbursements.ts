import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Disbursement {
  id: string;
  loan_id: string;
  amount: number;
  disbursement_method: string;
  reference_number: string;
  bank_name: string | null;
  account_number: string | null;
  notes: string | null;
  status: "pending" | "completed" | "failed";
  processed_by: string | null;
  processed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface CreateDisbursementParams {
  loan_id: string;
  amount: number;
  disbursement_method: string;
  bank_name?: string;
  account_number?: string;
  notes?: string;
}

export const useLoanDisbursements = (loanId?: string) => {
  return useQuery({
    queryKey: ["loan-disbursements", loanId],
    queryFn: async () => {
      if (!loanId) return [];
      
      const { data, error } = await supabase
        .from("loan_disbursements")
        .select("*")
        .eq("loan_id", loanId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Disbursement[];
    },
    enabled: !!loanId,
  });
};

export const useAllDisbursements = () => {
  return useQuery({
    queryKey: ["all-disbursements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("loan_disbursements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Disbursement[];
    },
  });
};

export const useCreateDisbursement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateDisbursementParams) => {
      const referenceNumber = `DSB-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      const { data, error } = await supabase
        .from("loan_disbursements")
        .insert({
          loan_id: params.loan_id,
          amount: params.amount,
          disbursement_method: params.disbursement_method,
          reference_number: referenceNumber,
          bank_name: params.bank_name || null,
          account_number: params.account_number || null,
          notes: params.notes || null,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["loan-disbursements", variables.loan_id] });
      queryClient.invalidateQueries({ queryKey: ["all-disbursements"] });
      toast.success("Disbursement record created");
    },
    onError: (error) => {
      toast.error("Failed to create disbursement: " + error.message);
    },
  });
};

export const useProcessDisbursement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      disbursementId, 
      status,
      processedBy,
    }: { 
      disbursementId: string; 
      status: "completed" | "failed";
      processedBy: string;
    }) => {
      const { error } = await supabase
        .from("loan_disbursements")
        .update({
          status,
          processed_by: processedBy,
          processed_at: new Date().toISOString(),
        })
        .eq("id", disbursementId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["loan-disbursements"] });
      queryClient.invalidateQueries({ queryKey: ["all-disbursements"] });
      toast.success("Disbursement processed successfully");
    },
    onError: (error) => {
      toast.error("Failed to process disbursement: " + error.message);
    },
  });
};
