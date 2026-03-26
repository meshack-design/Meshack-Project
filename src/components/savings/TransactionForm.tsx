import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useCreateTransaction } from "@/hooks/useSavings";

interface TransactionFormProps {
  accountId: string;
  currentBalance: number;
}

export const TransactionForm = ({
  accountId,
  currentBalance,
}: TransactionFormProps) => {
  const [depositAmount, setDepositAmount] = useState("");
  const [depositDescription, setDepositDescription] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawDescription, setWithdrawDescription] = useState("");

  const createTransaction = useCreateTransaction();

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (amount <= 0) return;

    createTransaction.mutate(
      {
        accountId,
        type: "deposit",
        amount,
        description: depositDescription || undefined,
      },
      {
        onSuccess: () => {
          setDepositAmount("");
          setDepositDescription("");
        },
      }
    );
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (amount <= 0) return;

    createTransaction.mutate(
      {
        accountId,
        type: "withdrawal",
        amount,
        description: withdrawDescription || undefined,
      },
      {
        onSuccess: () => {
          setWithdrawAmount("");
          setWithdrawDescription("");
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Transaction</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="deposit">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deposit" className="gap-2">
              <ArrowDownCircle className="h-4 w-4" />
              Deposit
            </TabsTrigger>
            <TabsTrigger value="withdraw" className="gap-2">
              <ArrowUpCircle className="h-4 w-4" />
              Withdraw
            </TabsTrigger>
          </TabsList>

          <TabsContent value="deposit">
            <form onSubmit={handleDeposit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="deposit-amount">Amount (KES)</Label>
                <Input
                  id="deposit-amount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deposit-desc">Description (Optional)</Label>
                <Textarea
                  id="deposit-desc"
                  value={depositDescription}
                  onChange={(e) => setDepositDescription(e.target.value)}
                  placeholder="e.g., Monthly savings"
                  rows={2}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createTransaction.isPending}
              >
                {createTransaction.isPending ? "Processing..." : "Deposit"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="withdraw">
            <form onSubmit={handleWithdraw} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="withdraw-amount">Amount (KES)</Label>
                <Input
                  id="withdraw-amount"
                  type="number"
                  min="1"
                  max={currentBalance}
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Available: KES {currentBalance.toLocaleString()}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="withdraw-desc">Description (Optional)</Label>
                <Textarea
                  id="withdraw-desc"
                  value={withdrawDescription}
                  onChange={(e) => setWithdrawDescription(e.target.value)}
                  placeholder="e.g., Emergency expense"
                  rows={2}
                />
              </div>
              <Button
                type="submit"
                variant="destructive"
                className="w-full"
                disabled={createTransaction.isPending}
              >
                {createTransaction.isPending ? "Processing..." : "Withdraw"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
