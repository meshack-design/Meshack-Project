-- Create loan products table
CREATE TABLE public.loan_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  min_amount DECIMAL(12,2) NOT NULL,
  max_amount DECIMAL(12,2) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  max_term_months INTEGER NOT NULL,
  processing_fee_percent DECIMAL(5,2) DEFAULT 1.00,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create loans table
CREATE TABLE public.loans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  loan_product_id UUID REFERENCES public.loan_products(id) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  term_months INTEGER NOT NULL,
  monthly_payment DECIMAL(12,2) NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL,
  balance DECIMAL(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'active', 'completed', 'rejected', 'defaulted')),
  purpose TEXT,
  applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  approved_at TIMESTAMP WITH TIME ZONE,
  disbursed_at TIMESTAMP WITH TIME ZONE,
  next_payment_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create loan repayments table
CREATE TABLE public.loan_repayments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  loan_id UUID REFERENCES public.loans(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  principal DECIMAL(12,2) NOT NULL,
  interest DECIMAL(12,2) NOT NULL,
  due_date DATE NOT NULL,
  paid_date TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'partial')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.loan_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_repayments ENABLE ROW LEVEL SECURITY;

-- Loan products policies (public read for active products)
CREATE POLICY "Anyone can view active loan products" 
ON public.loan_products FOR SELECT 
USING (is_active = true);

-- Loans policies
CREATE POLICY "Users can view their own loans" 
ON public.loans FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can apply for loans" 
ON public.loans FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Loan repayments policies
CREATE POLICY "Users can view their own repayments" 
ON public.loan_repayments FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.loans 
  WHERE loans.id = loan_repayments.loan_id 
  AND loans.user_id = auth.uid()
));

-- Add triggers for updated_at
CREATE TRIGGER update_loan_products_updated_at
BEFORE UPDATE ON public.loan_products
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_loans_updated_at
BEFORE UPDATE ON public.loans
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample loan products
INSERT INTO public.loan_products (name, description, min_amount, max_amount, interest_rate, max_term_months, processing_fee_percent) VALUES
('Emergency Loan', 'Quick access loan for urgent needs with fast approval', 5000, 50000, 12.00, 12, 1.00),
('Development Loan', 'For personal development and business growth', 50000, 500000, 14.00, 36, 1.50),
('School Fees Loan', 'Education financing for members and dependents', 10000, 300000, 10.00, 24, 1.00),
('Asset Financing', 'Purchase assets like vehicles, equipment, or property', 100000, 2000000, 15.00, 48, 2.00);