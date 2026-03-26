import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Banknote } from "lucide-react";
import { useCreateDisbursement } from "@/hooks/useDisbursements";
import { useUpdateLoanStatus, LoanWithMember } from "@/hooks/useAdmin";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface DisbursementDialogProps {
  loan: LoanWithMember | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const DisbursementDialog = ({ loan, open, onOpenChange }: DisbursementDialogProps) => {
  const { user } = useAuth();
  const createDisbursement = useCreateDisbursement();
  const updateLoanStatus = useUpdateLoanStatus();
  
  const [disbursementMethod, setDisbursementMethod] = useState("bank_transfer");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleDisburseFunds = async () => {
    if (!loan || !user) return;
    
    setIsProcessing(true);
    
    try {
      // Create disbursement record
      await createDisbursement.mutateAsync({
        loan_id: loan.id,
        amount: loan.amount,
        disbursement_method: disbursementMethod,
        bank_name: bankName || undefined,
        account_number: accountNumber || undefined,
        notes: notes || undefined,
      });
      
      // Update loan status to active with disbursement date
      await updateLoanStatus.mutateAsync({
        loanId: loan.id,
        status: "active",
        disbursedAt: new Date().toISOString(),
      });
      
      // Send notification
      if (loan.profiles) {
        await supabase.functions.invoke("send-notification", {
          body: {
            user_id: loan.user_id,
            type: "loan_approval",
            subject: "Your Loan Has Been Disbursed!",
            message: `Great news! Your loan of ${formatCurrency(loan.amount)} has been disbursed to your ${disbursementMethod === "bank_transfer" ? "bank account" : disbursementMethod}. The funds should be available shortly.`,
            phone: loan.profiles.phone,
          },
        });
      }
      
      onOpenChange(false);
      resetForm();
    } catch (error) {
      console.error("Disbursement failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setDisbursementMethod("bank_transfer");
    setBankName("");
    setAccountNumber("");
    setNotes("");
  };

  if (!loan) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            Disburse Loan Funds
          </DialogTitle>
          <DialogDescription>
            Disburse {formatCurrency(loan.amount)} to {loan.profiles?.first_name} {loan.profiles?.last_name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="method">Disbursement Method</Label>
            <Select value={disbursementMethod} onValueChange={setDisbursementMethod}>
              <SelectTrigger>
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                <SelectItem value="mobile_money">Mobile Money</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="cheque">Cheque</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {disbursementMethod === "bank_transfer" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  placeholder="Enter bank name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  placeholder="Enter account number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this disbursement"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="rounded-lg bg-muted p-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount to Disburse:</span>
              <span className="font-semibold">{formatCurrency(loan.amount)}</span>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-muted-foreground">Member:</span>
              <span>{loan.profiles?.first_name} {loan.profiles?.last_name}</span>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-muted-foreground">Member ID:</span>
              <span>{loan.profiles?.member_id}</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleDisburseFunds} disabled={isProcessing}>
            {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Disburse Funds
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
