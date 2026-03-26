-- Add explicit policies to deny anonymous access to profiles table
-- Drop existing policies first to recreate with proper role targeting
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Recreate policies targeting only authenticated users
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id);

-- Add explicit policies to deny anonymous access to savings_accounts table
DROP POLICY IF EXISTS "Users can view their own savings account" ON public.savings_accounts;
DROP POLICY IF EXISTS "Users can create their own savings account" ON public.savings_accounts;
DROP POLICY IF EXISTS "Users can update their own savings account" ON public.savings_accounts;

-- Recreate policies targeting only authenticated users
CREATE POLICY "Users can view their own savings account" 
ON public.savings_accounts 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own savings account" 
ON public.savings_accounts 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own savings account" 
ON public.savings_accounts 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id);