import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFinancialSummary, usePendingLoans, useAllLoans, useAllMembers } from "@/hooks/useAdmin";
import { 
  Users, 
  Wallet, 
  CreditCard, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  FileText,
  UserPlus,
  CheckCircle,
  XCircle,
  Activity
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { format, subDays, isAfter } from "date-fns";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Progress } from "@/components/ui/progress";
import ActivityHeatmap from "@/components/admin/ActivityHeatmap";

const AdminDashboard = () => {
  const { data: summary, isLoading: summaryLoading } = useFinancialSummary();
  const { data: pendingLoans, isLoading: loansLoading } = usePendingLoans();
  const { data: allLoans } = useAllLoans();
  const { data: allMembers } = useAllMembers();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate loan status distribution for pie chart
  const loanStatusData = allLoans
    ? Object.entries(
        allLoans.reduce((acc, loan) => {
          acc[loan.status] = (acc[loan.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ).map(([name, value]) => ({ 
        name: name.charAt(0).toUpperCase() + name.slice(1), 
        value 
      }))
    : [];

  const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

  // Calculate recent activity (last 7 days)
  const recentMembers = allMembers?.filter(m => 
    isAfter(new Date(m.created_at), subDays(new Date(), 7))
  ).length ?? 0;

  const recentLoans = allLoans?.filter(l => 
    isAfter(new Date(l.applied_at), subDays(new Date(), 7))
  ).length ?? 0;

  // Calculate monthly trend data
  const monthlyData = allLoans
    ? (() => {
        const months: Record<string, { applications: number; amount: number }> = {};
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          months[format(date, "MMM")] = { applications: 0, amount: 0 };
        }
        allLoans.forEach((loan) => {
          const month = format(new Date(loan.applied_at), "MMM");
          if (months[month] !== undefined) {
            months[month].applications++;
            months[month].amount += Number(loan.amount);
          }
        });
        return Object.entries(months).map(([month, data]) => ({ 
          month, 
          ...data 
        }));
      })()
    : [];

  // Calculate approval rate
  const approvedLoans = allLoans?.filter(l => l.status === "approved" || l.status === "active").length ?? 0;
  const totalProcessedLoans = allLoans?.filter(l => l.status !== "pending").length ?? 1;
  const approvalRate = Math.round((approvedLoans / totalProcessedLoans) * 100);

  // Collection rate (simplified - based on balance vs total amount)
  const totalDisbursed = allLoans?.filter(l => l.status === "active").reduce((sum, l) => sum + Number(l.total_amount), 0) ?? 0;
  const totalBalance = summary?.totalLoanBalance ?? 0;
  const collectionRate = totalDisbursed > 0 ? Math.round(((totalDisbursed - totalBalance) / totalDisbursed) * 100) : 0;

  const stats = [
    {
      title: "Total Members",
      value: summary?.totalMembers ?? 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      trend: recentMembers > 0 ? `+${recentMembers} this week` : "No new members",
      trendUp: recentMembers > 0,
    },
    {
      title: "Total Savings",
      value: formatCurrency(summary?.totalSavings ?? 0),
      icon: Wallet,
      color: "text-green-600",
      bgColor: "bg-green-100",
      trend: "3.5% interest rate",
      trendUp: true,
    },
    {
      title: "Active Loans",
      value: summary?.totalLoansActive ?? 0,
      icon: CreditCard,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      trend: `${recentLoans} applications this week`,
      trendUp: recentLoans > 0,
    },
    {
      title: "Outstanding Balance",
      value: formatCurrency(summary?.totalLoanBalance ?? 0),
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      trend: `${collectionRate}% collected`,
      trendUp: collectionRate > 50,
    },
  ];

  const quickActions = [
    { label: "Review Loans", icon: CreditCard, href: "/admin/loans", count: summary?.pendingLoans ?? 0 },
    { label: "Manage Members", icon: Users, href: "/admin/members", count: summary?.totalMembers ?? 0 },
    { label: "Send Notification", icon: Bell, href: "/admin/notifications" },
    { label: "View Reports", icon: FileText, href: "/admin/reports" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Board</h1>
          <p className="text-muted-foreground mt-1">Real-time overview of SACCO operations</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Activity className="w-4 h-4" />
          Last updated: {format(new Date(), "MMM d, h:mm a")}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  {summaryLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  )}
                  <div className="flex items-center gap-1 text-xs">
                    {stat.trendUp ? (
                      <ArrowUpRight className="w-3 h-3 text-green-600" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 text-muted-foreground" />
                    )}
                    <span className={stat.trendUp ? "text-green-600" : "text-muted-foreground"}>
                      {stat.trend}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending Loans Alert */}
      {(summary?.pendingLoans ?? 0) > 0 && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20 dark:border-orange-900">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/50">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900 dark:text-orange-100">
                  {summary?.pendingLoans} Pending Loan Application{summary?.pendingLoans !== 1 ? "s" : ""}
                </h3>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  Review and process loan applications awaiting approval
                </p>
              </div>
              <Button asChild size="sm">
                <Link to="/admin/loans">Review Applications</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Loan Trend Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Loan Applications Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="applications" 
                    stroke="hsl(var(--primary))" 
                    fillOpacity={1} 
                    fill="url(#colorApplications)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Loan Status Pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Loans by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              {loanStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={loanStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {loanStatusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  No loan data
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {loanStatusData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1 text-xs">
                  <div 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                  />
                  <span className="text-muted-foreground">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Heatmap */}
      <ActivityHeatmap />

      {/* Performance Metrics & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Performance Metrics */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground">Loan Approval Rate</span>
                <span className="font-medium">{approvalRate}%</span>
              </div>
              <Progress value={approvalRate} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground">Collection Rate</span>
                <span className="font-medium">{collectionRate}%</span>
              </div>
              <Progress value={collectionRate} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground">Member Growth</span>
                <span className="font-medium">+{recentMembers} this week</span>
              </div>
              <Progress value={Math.min((recentMembers / 10) * 100, 100)} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  to={action.href}
                  className="flex flex-col items-center gap-1 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors text-center"
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <action.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs font-medium">{action.label}</span>
                  {action.count !== undefined && action.count > 0 && (
                    <span className="text-xs text-muted-foreground">{action.count}</span>
                  )}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loansLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : pendingLoans && pendingLoans.length > 0 ? (
              <div className="space-y-3">
                {pendingLoans.slice(0, 4).map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-muted/30"
                  >
                    <div className="p-1.5 rounded-full bg-yellow-100">
                      <Clock className="w-3 h-3 text-yellow-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {loan.profiles?.first_name} {loan.profiles?.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(loan.amount)} • {format(new Date(loan.applied_at), "MMM d")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground text-sm">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                All caught up!
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
