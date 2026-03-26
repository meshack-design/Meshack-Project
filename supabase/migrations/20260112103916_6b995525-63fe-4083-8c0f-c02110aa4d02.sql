-- Create loan_disbursements table to track fund transfers
CREATE TABLE public.loan_disbursements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  disbursement_method TEXT NOT NULL DEFAULT 'bank_transfer',
  reference_number TEXT NOT NULL,
  bank_name TEXT,
  account_number TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  processed_by UUID,
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.loan_disbursements ENABLE ROW LEVEL SECURITY;

-- Create policies - admins can manage all, users can view their own loan disbursements
CREATE POLICY "Admins can manage all disbursements"
ON public.loan_disbursements
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view their own disbursements"
ON public.loan_disbursements
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.loans 
    WHERE loans.id = loan_disbursements.loan_id 
    AND loans.user_id = auth.uid()
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_loan_disbursements_updated_at
BEFORE UPDATE ON public.loan_disbursements
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster lookups
CREATE INDEX idx_loan_disbursements_loan_id ON public.loan_disbursements(loan_id);
CREATE INDEX idx_loan_disbursements_status ON public.loan_disbursements(status);