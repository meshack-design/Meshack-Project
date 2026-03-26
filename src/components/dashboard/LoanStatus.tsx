import { CreditCard, Calendar, TrendingDown, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const LoanStatus = () => {
  const loan = {
    type: "Development Loan",
    originalAmount: 500000,
    remainingBalance: 280000,
    monthlyPayment: 12500,
    interestRate: 12,
    nextPaymentDate: "January 15, 2025",
    status: "active",
    paidPercentage: 44,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-foreground">Active Loan</h2>
        <span className="px-3 py-1 bg-success/10 text-success text-xs font-semibold rounded-full">
          On Track
        </span>
      </div>
      
      <div className="p-5 space-y-6">
        {/* Loan Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">{loan.type}</span>
            <span className="text-sm font-medium text-foreground">{loan.paidPercentage}% Paid</span>
          </div>
          <Progress value={loan.paidPercentage} className="h-2" />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">Paid: {formatCurrency(loan.originalAmount - loan.remainingBalance)}</span>
            <span className="text-xs text-muted-foreground">Remaining: {formatCurrency(loan.remainingBalance)}</span>
          </div>
        </div>

        {/* Loan Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Monthly Payment</span>
            </div>
            <p className="font-display text-lg font-bold text-foreground">
              {formatCurrency(loan.monthlyPayment)}
            </p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Interest Rate</span>
            </div>
            <p className="font-display text-lg font-bold text-foreground">
              {loan.interestRate}% p.a.
            </p>
          </div>
        </div>

        {/* Next Payment */}
        <div className="flex items-center justify-between p-4 bg-warning/10 rounded-lg border border-warning/20">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-warning" />
            <div>
              <p className="text-sm font-medium text-foreground">Next Payment Due</p>
              <p className="text-xs text-muted-foreground">{loan.nextPaymentDate}</p>
            </div>
          </div>
          <Button size="sm" variant="default">
            Pay Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LoanStatus;
