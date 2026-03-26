import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface LoanProduct {
  id: string;
  name: string;
  description: string | null;
  min_amount: number;
  max_amount: number;
  interest_rate: number;
  max_term_months: number;
  processing_fee_percent: number;
  is_active: boolean;
}

export interface Loan {
  id: string;
  user_id: string;
  loan_product_id: string;
  amount: number;
  interest_rate: number;
  term_months: number;
  monthly_payment: number;
  total_amount: number;
  balance: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'rejected' | 'defaulted';
  purpose: string | null;
  applied_at: string;
  approved_at: string | null;
  disbursed_at: string | null;
  next_payment_date: string | null;
  loan_products?: LoanProduct;
}

export interface LoanRepayment {
  id: string;
  loan_id: string;
  amount: number;
  principal: number;
  interest: number;
  due_date: string;
  paid_date: string | null;
  status: 'pending' | 'paid' | 'overdue' | 'partial';
}

export function useLoanProducts() {
  return useQuery({
    queryKey: ['loan-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('loan_products')
        .select('*')
        .eq('is_active', true)
        .order('min_amount', { ascending: true });
      
      if (error) throw error;
      return data as LoanProduct[];
    },
  });
}

export function useUserLoans() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['user-loans', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('loans')
        .select('*, loan_products(*)')
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false });
      
      if (error) throw error;
      return data as Loan[];
    },
    enabled: !!user,
  });
}

export function useLoanRepayments(loanId: string) {
  return useQuery({
    queryKey: ['loan-repayments', loanId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('loan_repayments')
        .select('*')
        .eq('loan_id', loanId)
        .order('due_date', { ascending: true });
      
      if (error) throw error;
      return data as LoanRepayment[];
    },
    enabled: !!loanId,
  });
}

interface ApplyLoanParams {
  loan_product_id: string;
  amount: number;
  term_months: number;
  purpose?: string;
  interest_rate: number;
  monthly_payment: number;
  total_amount: number;
}

export function useApplyLoan() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: ApplyLoanParams) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('loans')
        .insert({
          user_id: user.id,
          loan_product_id: params.loan_product_id,
          amount: params.amount,
          interest_rate: params.interest_rate,
          term_months: params.term_months,
          monthly_payment: params.monthly_payment,
          total_amount: params.total_amount,
          balance: params.total_amount,
          purpose: params.purpose || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-loans'] });
      toast.success('Loan application submitted successfully!');
    },
    onError: (error) => {
      toast.error('Failed to submit loan application: ' + error.message);
    },
  });
}

export function calculateLoan(amount: number, interestRate: number, termMonths: number) {
  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                         (Math.pow(1 + monthlyRate, termMonths) - 1);
  const totalAmount = monthlyPayment * termMonths;
  const totalInterest = totalAmount - amount;
  
  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
  };
}
