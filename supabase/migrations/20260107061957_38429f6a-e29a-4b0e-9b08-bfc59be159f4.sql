-- Create savings accounts table
CREATE TABLE public.savings_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  account_number TEXT NOT NULL UNIQUE,
  balance NUMERIC NOT NULL DEFAULT 0,
  interest_rate NUMERIC NOT NULL DEFAULT 3.5,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create savings transactions table
CREATE TABLE public.savings_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES public.savings_accounts(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'interest')),
  amount NUMERIC NOT NULL,
  description TEXT,
  reference_number TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create savings goals table
CREATE TABLE public.savings_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES public.savings_accounts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  target_amount NUMERIC NOT NULL,
  current_amount NUMERIC NOT NULL DEFAULT 0,
  target_date DATE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.savings_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;

-- RLS policies for savings_accounts
CREATE POLICY "Users can view their own savings account"
  ON public.savings_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own savings account"
  ON public.savings_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own savings account"
  ON public.savings_accounts FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS policies for savings_transactions
CREATE POLICY "Users can view their own transactions"
  ON public.savings_transactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.savings_accounts
    WHERE savings_accounts.id = savings_transactions.account_id
    AND savings_accounts.user_id = auth.uid()
  ));

CREATE POLICY "Users can create transactions on their account"
  ON public.savings_transactions FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.savings_accounts
    WHERE savings_accounts.id = savings_transactions.account_id
    AND savings_accounts.user_id = auth.uid()
  ));

-- RLS policies for savings_goals
CREATE POLICY "Users can view their own goals"
  ON public.savings_goals FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.savings_accounts
    WHERE savings_accounts.id = savings_goals.account_id
    AND savings_accounts.user_id = auth.uid()
  ));

CREATE POLICY "Users can create goals on their account"
  ON public.savings_goals FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.savings_accounts
    WHERE savings_accounts.id = savings_goals.account_id
    AND savings_accounts.user_id = auth.uid()
  ));

CREATE POLICY "Users can update their own goals"
  ON public.savings_goals FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.savings_accounts
    WHERE savings_accounts.id = savings_goals.account_id
    AND savings_accounts.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete their own goals"
  ON public.savings_goals FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.savings_accounts
    WHERE savings_accounts.id = savings_goals.account_id
    AND savings_accounts.user_id = auth.uid()
  ));

-- Add triggers for updated_at
CREATE TRIGGER update_savings_accounts_updated_at
  BEFORE UPDATE ON public.savings_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_savings_goals_updated_at
  BEFORE UPDATE ON public.savings_goals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();