import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, Filter, ArrowDownCircle, ArrowUpCircle, FileText, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

interface UnifiedTransaction {
  id: string;
  date: string;
  type: string;
  description: string;
  amount: number;
  reference: string;
  source: "savings" | "loan";
}

const Transactions = () => {
  const { user } = useAuth();
  const [typeFilter, setTypeFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: savingsTransactions, isLoading: loadingSavings } = useQuery({
    queryKey: ["savings-transactions", user?.id],
    queryFn: async () => {
      const { data: accounts } = await supabase
        .from("savings_accounts")
        .select("id")
        .eq("user_id", user!.id);

      if (!accounts?.length) return [];

      const accountIds = accounts.map((a) => a.id);
      const { data, error } = await supabase
        .from("savings_transactions")
        .select("*")
        .in("account_id", accountIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.id,
  });

  const { data: loanRepayments, isLoading: loadingLoans } = useQuery({
    queryKey: ["loan-repayments-all", user?.id],
    queryFn: async () => {
      const { data: loans } = await supabase
        .from("loans")
        .select("id")
        .eq("user_id", user!.id);

      if (!loans?.length) return [];

      const loanIds = loans.map((l) => l.id);
      const { data, error } = await supabase
        .from("loan_repayments")
        .select("*")
        .in("loan_id", loanIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.id,
  });

  const unified = useMemo<UnifiedTransaction[]>(() => {
    const items: UnifiedTransaction[] = [];

    savingsTransactions?.forEach((t) => {
      items.push({
        id: t.id,
        date: t.created_at,
        type: t.type,
        description: t.description || `${t.type === "deposit" ? "Deposit" : "Withdrawal"}`,
        amount: t.type === "deposit" ? t.amount : -t.amount,
        reference: t.reference_number,
        source: "savings",
      });
    });

    loanRepayments?.forEach((r) => {
      items.push({
        id: r.id,
        date: r.paid_date || r.created_at,
        type: "repayment",
        description: `Loan repayment`,
        amount: -r.amount,
        reference: r.id.slice(0, 8).toUpperCase(),
        source: "loan",
      });
    });

    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return items;
  }, [savingsTransactions, loanRepayments]);

  const filtered = useMemo(() => {
    return unified.filter((t) => {
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (startDate && new Date(t.date) < new Date(startDate)) return false;
      if (endDate && new Date(t.date) > new Date(endDate + "T23:59:59")) return false;
      return true;
    });
  }, [unified, typeFilter, startDate, endDate]);

  const isLoading = loadingSavings || loadingLoans;

  const handleExport = () => {
    if (!filtered.length) return;
    const header = "Date,Type,Description,Amount,Reference,Source\n";
    const rows = filtered
      .map(
        (t) =>
          `${format(new Date(t.date), "yyyy-MM-dd")},${t.type},"${t.description}",${t.amount},${t.reference},${t.source}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const typeBadge = (type: string) => {
    switch (type) {
      case "deposit":
        return <Badge className="bg-green-100 text-green-800">Deposit</Badge>;
      case "withdrawal":
        return <Badge className="bg-orange-100 text-orange-800">Withdrawal</Badge>;
      case "repayment":
        return <Badge className="bg-blue-100 text-blue-800">Repayment</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Transactions</h1>
        <p className="text-muted-foreground">View all your transaction history across accounts</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Transactions</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" />
              Filters
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} disabled={!filtered.length}>
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showFilters && (
            <div className="grid gap-4 md:grid-cols-4 mb-6 p-4 bg-muted rounded-lg">
              <div className="space-y-2">
                <label className="text-sm font-medium">Type</label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="deposit">Deposits</SelectItem>
                    <SelectItem value="withdrawal">Withdrawals</SelectItem>
                    <SelectItem value="repayment">Loan Repayments</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div className="flex items-end">
                <Button variant="ghost" onClick={() => { setTypeFilter("all"); setStartDate(""); setEndDate(""); }}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium">No transactions yet</p>
              <p className="text-sm mt-1">Your transaction history will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(t.date), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>{typeBadge(t.type)}</TableCell>
                      <TableCell>{t.description}</TableCell>
                      <TableCell className="font-mono text-xs">{t.reference}</TableCell>
                      <TableCell className={`text-right font-medium ${t.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {t.amount >= 0 ? "+" : ""}
                        {t.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Transactions;
