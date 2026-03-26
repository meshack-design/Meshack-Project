import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface SavingsAccount {
  id: string;
  user_id: string;
  account_number: string;
  balance: number;
  interest_rate: number;
  created_at: string;
  updated_at: string;
}

export interface SavingsTransaction {
  id: string;
  account_id: string;
  type: "deposit" | "withdrawal" | "interest";
  amount: number;
  description: string | null;
  reference_number: string;
  created_at: string;
}

export interface SavingsGoal {
  id: string;
  account_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export const useSavingsAccount = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["savings-account", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_accounts")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (error) throw error;
      return data as SavingsAccount | null;
    },
    enabled: !!user,
  });
};

export const useCreateSavingsAccount = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const accountNumber = `SAV-${Date.now().toString(36).toUpperCase()}`;
      const { data, error } = await supabase
        .from("savings_accounts")
        .insert({
          user_id: user!.id,
          account_number: accountNumber,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savings-account"] });
      toast.success("Savings account created successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useSavingsTransactions = (accountId: string | undefined, filters?: {
  type?: string;
  startDate?: Date;
  endDate?: Date;
}) => {
  return useQuery({
    queryKey: ["savings-transactions", accountId, filters],
    queryFn: async () => {
      let query = supabase
        .from("savings_transactions")
        .select("*")
        .eq("account_id", accountId!)
        .order("created_at", { ascending: false });

      if (filters?.type && filters.type !== "all") {
        query = query.eq("type", filters.type);
      }
      if (filters?.startDate) {
        query = query.gte("created_at", filters.startDate.toISOString());
      }
      if (filters?.endDate) {
        query = query.lte("created_at", filters.endDate.toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as SavingsTransaction[];
    },
    enabled: !!accountId,
  });
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      accountId,
      type,
      amount,
      description,
    }: {
      accountId: string;
      type: "deposit" | "withdrawal";
      amount: number;
      description?: string;
    }) => {
      // Get current balance
      const { data: account, error: accountError } = await supabase
        .from("savings_accounts")
        .select("balance")
        .eq("id", accountId)
        .single();

      if (accountError) throw accountError;

      const currentBalance = Number(account.balance);
      if (type === "withdrawal" && amount > currentBalance) {
        throw new Error("Insufficient balance");
      }

      const newBalance = type === "deposit" 
        ? currentBalance + amount 
        : currentBalance - amount;

      // Create transaction
      const referenceNumber = `TXN-${Date.now().toString(36).toUpperCase()}`;
      const { error: txnError } = await supabase
        .from("savings_transactions")
        .insert({
          account_id: accountId,
          type,
          amount,
          description,
          reference_number: referenceNumber,
        });

      if (txnError) throw txnError;

      // Update balance
      const { error: updateError } = await supabase
        .from("savings_accounts")
        .update({ balance: newBalance })
        .eq("id", accountId);

      if (updateError) throw updateError;

      return { newBalance };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["savings-account"] });
      queryClient.invalidateQueries({ queryKey: ["savings-transactions"] });
      toast.success(
        variables.type === "deposit"
          ? "Deposit successful!"
          : "Withdrawal successful!"
      );
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useSavingsGoals = (accountId: string | undefined) => {
  return useQuery({
    queryKey: ["savings-goals", accountId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_goals")
        .select("*")
        .eq("account_id", accountId!)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as SavingsGoal[];
    },
    enabled: !!accountId,
  });
};

export const useCreateGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      accountId,
      name,
      targetAmount,
      targetDate,
    }: {
      accountId: string;
      name: string;
      targetAmount: number;
      targetDate?: Date;
    }) => {
      const { data, error } = await supabase
        .from("savings_goals")
        .insert({
          account_id: accountId,
          name,
          target_amount: targetAmount,
          target_date: targetDate?.toISOString().split("T")[0],
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savings-goals"] });
      toast.success("Savings goal created!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      goalId,
      currentAmount,
      isCompleted,
    }: {
      goalId: string;
      currentAmount?: number;
      isCompleted?: boolean;
    }) => {
      const { error } = await supabase
        .from("savings_goals")
        .update({
          ...(currentAmount !== undefined && { current_amount: currentAmount }),
          ...(isCompleted !== undefined && { is_completed: isCompleted }),
        })
        .eq("id", goalId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savings-goals"] });
      toast.success("Goal updated!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (goalId: string) => {
      const { error } = await supabase
        .from("savings_goals")
        .delete()
        .eq("id", goalId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savings-goals"] });
      toast.success("Goal deleted!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};
