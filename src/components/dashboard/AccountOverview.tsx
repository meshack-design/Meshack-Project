import { ArrowUpRight, ArrowDownRight, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const AccountOverview = () => {
  const [showBalances, setShowBalances] = useState(true);

  const accounts = [
    {
      type: "Total Savings",
      balance: 485250.00,
      change: "+12.5%",
      trend: "up",
      color: "bg-success/10 text-success",
    },
    {
      type: "Share Capital",
      balance: 150000.00,
      change: "+5.2%",
      trend: "up",
      color: "bg-info/10 text-info",
    },
    {
      type: "Outstanding Loan",
      balance: 280000.00,
      change: "-8.3%",
      trend: "down",
      color: "bg-warning/10 text-warning",
    },
    {
      type: "Available Credit",
      balance: 1175750.00,
      change: "3x savings",
      trend: "up",
      color: "bg-primary/10 text-primary",
    },
  ];

  const formatCurrency = (amount: number) => {
    if (!showBalances) return "KES ****";
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-foreground">Account Overview</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowBalances(!showBalances)}
          className="text-muted-foreground"
        >
          {showBalances ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
          {showBalances ? "Hide" : "Show"} Balances
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {accounts.map((account) => (
          <div
            key={account.type}
            className="p-5 bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-sm text-muted-foreground">{account.type}</span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${account.color}`}>
                {account.trend === "up" ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {account.change}
              </span>
            </div>
            <p className="font-display text-2xl font-bold text-foreground">
              {formatCurrency(account.balance)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountOverview;
