import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePendingLoans, useAllLoans, useUpdateLoanStatus, LoanWithMember } from "@/hooks/useAdmin";
import { CreditCard, Check, X, Clock, Loader2, Banknote, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DisbursementDialog } from "@/components/admin/DisbursementDialog";
import { supabase } from "@/integrations/supabase/client";

const AdminLoans = () => {
  const { data: pendingLoans, isLoading: pendingLoading } = usePendingLoans();
  const { data: allLoans, isLoading: allLoading } = useAllLoans();
  const updateStatus = useUpdateLoanStatus();
  
  const [selectedLoan, setSelectedLoan] = useState<string | null>(null);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [disburseLoan, setDisburseLoan] = useState<LoanWithMember | null>(null);

  // Get approved loans awaiting disbursement
  const approvedLoans = allLoans?.filter(loan => loan.status === "approved" && !loan.disbursed_at) ?? [];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleAction = async () => {
    if (!selectedLoan || !action) return;
    
    const loan = [...(pendingLoans || []), ...(allLoans || [])].find(l => l.id === selectedLoan);
    
    try {
      await updateStatus.mutateAsync({
        loanId: selectedLoan,
        status: action === "approve" ? "approved" : "rejected",
      });
      
      // Send notification for approval/rejection
      if (loan?.profiles) {
        await supabase.functions.invoke("send-notification", {
          body: {
            user_id: loan.user_id,
            type: "loan_approval",
            subject: action === "approve" 
              ? "Your Loan Application Has Been Approved!" 
              : "Update on Your Loan Application",
            message: action === "approve"
              ? `Congratulations! Your loan application for ${formatCurrency(loan.amount)} has been approved. Funds will be disbursed shortly.`
              : `We regret to inform you that your loan application for ${formatCurrency(loan.amount)} has not been approved at this time.`,
            phone: loan.profiles.phone,
          },
        });
      }
      
      toast.success(`Loan ${action === "approve" ? "approved" : "rejected"} successfully`);
      setSelectedLoan(null);
      setAction(null);
    } catch (error) {
      toast.error("Failed to update loan status");
    }
  };

  const getStatusBadge = (status: string, disbursedAt?: string | null) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      pending: { variant: "secondary", label: "Pending" },
      approved: { variant: "default", label: disbursedAt ? "Disbursed" : "Awaiting Disbursement" },
      active: { variant: "default", label: "Active" },
      rejected: { variant: "destructive", label: "Rejected" },
      completed: { variant: "outline", label: "Completed" },
    };
    
    const config = variants[status] ?? { variant: "outline", label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const LoanCard = ({ loan, showActions = false, showDisbursement = false }: { loan: LoanWithMember; showActions?: boolean; showDisbursement?: boolean }) => (
    <div className="p-4 rounded-lg border bg-card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold">
            {loan.profiles?.first_name} {loan.profiles?.last_name}
          </h3>
          <p className="text-sm text-muted-foreground">
            {loan.profiles?.member_id} • {loan.loan_products?.name}
          </p>
        </div>
        {getStatusBadge(loan.status, loan.disbursed_at)}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-xs text-muted-foreground">Amount</p>
          <p className="font-semibold">{formatCurrency(loan.amount)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Term</p>
          <p className="font-semibold">{loan.term_months} months</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Interest Rate</p>
          <p className="font-semibold">{loan.interest_rate}%</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Monthly Payment</p>
          <p className="font-semibold">{formatCurrency(loan.monthly_payment)}</p>
        </div>
      </div>
      
      {loan.purpose && (
        <div className="mb-4">
          <p className="text-xs text-muted-foreground">Purpose</p>
          <p className="text-sm">{loan.purpose}</p>
        </div>
      )}
      
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex flex-col gap-1">
          <span>Applied: {format(new Date(loan.applied_at), "MMM d, yyyy h:mm a")}</span>
          {loan.disbursed_at && (
            <span className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-3 h-3" />
              Disbursed: {format(new Date(loan.disbursed_at), "MMM d, yyyy h:mm a")}
            </span>
          )}
        </div>
        
        {showActions && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => {
                setSelectedLoan(loan.id);
                setAction("reject");
              }}
            >
              <X className="w-4 h-4 mr-1" />
              Reject
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSelectedLoan(loan.id);
                setAction("approve");
              }}
            >
              <Check className="w-4 h-4 mr-1" />
              Approve
            </Button>
          </div>
        )}
        
        {showDisbursement && (
          <Button
            size="sm"
            onClick={() => setDisburseLoan(loan)}
          >
            <Banknote className="w-4 h-4 mr-1" />
            Disburse Funds
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Loan Management</h1>
        <p className="text-muted-foreground mt-1">
          Review and manage loan applications
        </p>
      </div>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="w-4 h-4" />
            Pending ({pendingLoans?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="disbursement" className="gap-2">
            <Banknote className="w-4 h-4" />
            Awaiting Disbursement ({approvedLoans.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-2">
            <CreditCard className="w-4 h-4" />
            All Loans
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-40 w-full" />
                  ))}
                </div>
              ) : pendingLoans && pendingLoans.length > 0 ? (
                <div className="space-y-4">
                  {pendingLoans.map((loan) => (
                    <LoanCard key={loan.id} loan={loan} showActions />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No pending loan applications
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disbursement">
          <Card>
            <CardHeader>
              <CardTitle>Loans Awaiting Disbursement</CardTitle>
            </CardHeader>
            <CardContent>
              {allLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-40 w-full" />
                  ))}
                </div>
              ) : approvedLoans.length > 0 ? (
                <div className="space-y-4">
                  {approvedLoans.map((loan) => (
                    <LoanCard key={loan.id} loan={loan} showDisbursement />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No loans awaiting disbursement
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>All Loans</CardTitle>
            </CardHeader>
            <CardContent>
              {allLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-40 w-full" />
                  ))}
                </div>
              ) : allLoans && allLoans.length > 0 ? (
                <div className="space-y-4">
                  {allLoans.map((loan) => (
                    <LoanCard key={loan.id} loan={loan} />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No loans found
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Disbursement Dialog */}
      <DisbursementDialog
        loan={disburseLoan}
        open={!!disburseLoan}
        onOpenChange={(open) => !open && setDisburseLoan(null)}
      />

      {/* Confirmation Dialog */}
      <Dialog open={!!selectedLoan && !!action} onOpenChange={() => { setSelectedLoan(null); setAction(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === "approve" ? "Approve Loan" : "Reject Loan"}
            </DialogTitle>
            <DialogDescription>
              {action === "approve"
                ? "Are you sure you want to approve this loan application? The member will be notified."
                : "Are you sure you want to reject this loan application? This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSelectedLoan(null); setAction(null); }}>
              Cancel
            </Button>
            <Button
              variant={action === "reject" ? "destructive" : "default"}
              onClick={handleAction}
              disabled={updateStatus.isPending}
            >
              {updateStatus.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {action === "approve" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminLoans;
