import AccountOverview from "@/components/dashboard/AccountOverview";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import LoanStatus from "@/components/dashboard/LoanStatus";
import { useAuth } from "@/contexts/AuthContext";

const Dashboard = () => {
  const { profile } = useAuth();
  const firstName = profile?.first_name || "Member";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-primary text-primary-foreground rounded-2xl p-6 md:p-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">
          Welcome back, {firstName}! 👋
        </h1>
        <p className="text-primary-foreground/80">
          Your SACCO account is performing well. Keep up the great savings habit!
        </p>
      </div>

      {/* Account Overview */}
      <AccountOverview />

      {/* Quick Actions */}
      <QuickActions />

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        <RecentTransactions />
        <LoanStatus />
      </div>
    </div>
  );
};

export default Dashboard;
