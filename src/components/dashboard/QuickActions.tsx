import { 
  PiggyBank, 
  CreditCard, 
  Send, 
  FileText, 
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      icon: PiggyBank,
      label: "Deposit",
      description: "Add to savings",
      color: "bg-success/10 text-success hover:bg-success/20",
      href: "/dashboard/savings",
    },
    {
      icon: CreditCard,
      label: "Apply Loan",
      description: "Quick application",
      color: "bg-info/10 text-info hover:bg-info/20",
      href: "/dashboard/loans",
    },
    {
      icon: Send,
      label: "Transfer",
      description: "Send money",
      color: "bg-warning/10 text-warning hover:bg-warning/20",
      href: "/dashboard/transactions",
    },
    {
      icon: FileText,
      label: "Statement",
      description: "Download PDF",
      color: "bg-primary/10 text-primary hover:bg-primary/20",
      href: "/dashboard/transactions",
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-semibold text-foreground">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.href)}
            className={`p-5 rounded-xl border border-border transition-all duration-200 ${action.color} group cursor-pointer`}
          >
            <action.icon className="w-6 h-6 mb-3" />
            <p className="font-semibold text-foreground text-left">{action.label}</p>
            <p className="text-xs text-muted-foreground text-left">{action.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
