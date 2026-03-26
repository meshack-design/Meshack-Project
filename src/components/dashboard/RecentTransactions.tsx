import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Transaction {
  id: string;
  type: "credit" | "debit";
  description: string;
  amount: number;
  date: string;
  category: string;
}

const RecentTransactions = () => {
  const transactions: Transaction[] = [
    {
      id: "1",
      type: "credit",
      description: "Monthly Savings Deposit",
      amount: 15000,
      date: "Today, 10:30 AM",
      category: "Savings",
    },
    {
      id: "2",
      type: "debit",
      description: "Loan Repayment - Dec 2024",
      amount: 12500,
      date: "Yesterday, 2:15 PM",
      category: "Loan",
    },
    {
      id: "3",
      type: "credit",
      description: "Share Contribution",
      amount: 5000,
      date: "Dec 28, 2024",
      category: "Shares",
    },
    {
      id: "4",
      type: "credit",
      description: "Interest Payment - Q4",
      amount: 8750,
      date: "Dec 25, 2024",
      category: "Interest",
    },
    {
      id: "5",
      type: "debit",
      description: "Withdrawal - M-Pesa",
      amount: 20000,
      date: "Dec 22, 2024",
      category: "Withdrawal",
    },
  ];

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
        <h2 className="font-display text-xl font-semibold text-foreground">Recent Transactions</h2>
        <Button variant="ghost" size="sm" className="text-primary">
          View All
        </Button>
      </div>
      <div className="divide-y divide-border">
        {transactions.map((tx) => (
          <div key={tx.id} className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              tx.type === "credit" ? "bg-success/10" : "bg-destructive/10"
            }`}>
              {tx.type === "credit" ? (
                <ArrowDownLeft className="w-5 h-5 text-success" />
              ) : (
                <ArrowUpRight className="w-5 h-5 text-destructive" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{tx.description}</p>
              <p className="text-sm text-muted-foreground">{tx.date}</p>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${
                tx.type === "credit" ? "text-success" : "text-foreground"
              }`}>
                {tx.type === "credit" ? "+" : "-"}{formatCurrency(tx.amount)}
              </p>
              <p className="text-xs text-muted-foreground">{tx.category}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentTransactions;
