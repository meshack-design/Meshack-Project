import { useAuth } from '@/contexts/AuthContext';
import { useUserLoans } from '@/hooks/useLoans';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Banknote, Clock, CheckCircle2, XCircle, FileText } from 'lucide-react';

interface Disbursement {
  id: string;
  loan_id: string;
  amount: number;
  disbursement_method: string;
  reference_number: string;
  bank_name: string | null;
  account_number: string | null;
  notes: string | null;
  status: string;
  processed_at: string | null;
  created_at: string;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
  }).format(amount);
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'completed':
      return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20"><CheckCircle2 className="mr-1 h-3 w-3" />Completed</Badge>;
    case 'pending':
      return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
    case 'failed':
      return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getMethodLabel(method: string) {
  switch (method) {
    case 'bank_transfer':
      return 'Bank Transfer';
    case 'mpesa':
      return 'M-Pesa';
    case 'cash':
      return 'Cash';
    case 'cheque':
      return 'Cheque';
    default:
      return method;
  }
}

function maskAccountNumber(accountNumber: string | null) {
  if (!accountNumber) return '-';
  if (accountNumber.length <= 4) return accountNumber;
  return '****' + accountNumber.slice(-4);
}

export function DisbursementHistory() {
  const { user } = useAuth();
  const { data: loans } = useUserLoans();
  
  const loanIds = loans?.map(l => l.id) || [];
  
  const { data: disbursements, isLoading } = useQuery({
    queryKey: ['user-disbursements', loanIds],
    queryFn: async () => {
      if (loanIds.length === 0) return [];
      
      const { data, error } = await supabase
        .from('loan_disbursements')
        .select('*')
        .in('loan_id', loanIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Disbursement[];
    },
    enabled: !!user && loanIds.length > 0,
  });

  // Get loan info for display
  const getLoanInfo = (loanId: string) => {
    const loan = loans?.find(l => l.id === loanId);
    return loan ? `${loan.loan_products?.name || 'Loan'} - ${formatCurrency(loan.amount)}` : 'Loan';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!disbursements || disbursements.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="p-4 bg-muted rounded-full mb-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No Disbursements Yet</h3>
          <p className="text-muted-foreground text-center max-w-md">
            Once your loan is approved and disbursed, you'll see the transaction details here.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Calculate summary stats
  const completedDisbursements = disbursements.filter(d => d.status === 'completed');
  const totalDisbursed = completedDisbursements.reduce((sum, d) => sum + d.amount, 0);
  const pendingDisbursements = disbursements.filter(d => d.status === 'pending').length;

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Banknote className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Disbursed</p>
              <p className="text-xl font-bold">{formatCurrency(totalDisbursed)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-xl font-bold">{completedDisbursements.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 bg-yellow-500/10 rounded-lg">
              <Clock className="h-5 w-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-xl font-bold">{pendingDisbursements}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disbursement Table */}
      <Card>
        <CardHeader>
          <CardTitle>Disbursement History</CardTitle>
          <CardDescription>Track all fund transfers for your loans</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Loan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {disbursements.map((disbursement) => (
                <TableRow key={disbursement.id}>
                  <TableCell className="font-mono text-sm">
                    {disbursement.reference_number}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {getLoanInfo(disbursement.loan_id)}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(disbursement.amount)}
                  </TableCell>
                  <TableCell>{getMethodLabel(disbursement.disbursement_method)}</TableCell>
                  <TableCell>
                    {disbursement.bank_name && (
                      <span className="text-muted-foreground text-sm">
                        {disbursement.bank_name} - {maskAccountNumber(disbursement.account_number)}
                      </span>
                    )}
                    {!disbursement.bank_name && '-'}
                  </TableCell>
                  <TableCell>{getStatusBadge(disbursement.status)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {disbursement.processed_at 
                      ? format(new Date(disbursement.processed_at), 'MMM dd, yyyy')
                      : format(new Date(disbursement.created_at), 'MMM dd, yyyy')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
