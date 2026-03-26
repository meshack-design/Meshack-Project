import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Loan } from '@/hooks/useLoans';
import { format } from 'date-fns';
import { CreditCard, Calendar, TrendingUp } from 'lucide-react';

interface ActiveLoansProps {
  loans: Loan[];
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
  }).format(amount);
}

function getStatusBadge(status: Loan['status']) {
  const variants: Record<Loan['status'], { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'secondary', label: 'Pending' },
    approved: { variant: 'default', label: 'Approved' },
    active: { variant: 'default', label: 'Active' },
    completed: { variant: 'outline', label: 'Completed' },
    rejected: { variant: 'destructive', label: 'Rejected' },
    defaulted: { variant: 'destructive', label: 'Defaulted' },
  };
  const config = variants[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function ActiveLoans({ loans }: ActiveLoansProps) {
  const activeLoans = loans.filter(loan => ['active', 'approved'].includes(loan.status));

  if (activeLoans.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Active Loans</h3>
          <p className="text-muted-foreground text-center">
            You don't have any active loans. Apply for a loan to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {activeLoans.map((loan) => {
        const paidAmount = loan.total_amount - loan.balance;
        const progressPercent = (paidAmount / loan.total_amount) * 100;

        return (
          <Card key={loan.id}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">
                    {loan.loan_products?.name || 'Loan'}
                  </CardTitle>
                  <CardDescription>
                    Applied on {format(new Date(loan.applied_at), 'MMM d, yyyy')}
                  </CardDescription>
                </div>
                {getStatusBadge(loan.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Repayment Progress</span>
                  <span className="font-medium">{progressPercent.toFixed(1)}%</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Paid: {formatCurrency(paidAmount)}</span>
                  <span>Remaining: {formatCurrency(loan.balance)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Principal</p>
                    <p className="font-medium">{formatCurrency(loan.amount)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Monthly Payment</p>
                  <p className="font-medium">{formatCurrency(loan.monthly_payment)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Interest Rate</p>
                  <p className="font-medium">{loan.interest_rate}% p.a.</p>
                </div>
                {loan.next_payment_date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Next Payment</p>
                      <p className="font-medium">{format(new Date(loan.next_payment_date), 'MMM d, yyyy')}</p>
                    </div>
                  </div>
                )}
              </div>

              {loan.status === 'active' && (
                <Button className="w-full mt-2">Make Payment</Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
