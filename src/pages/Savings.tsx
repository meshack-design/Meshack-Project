import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccountOverview } from "@/components/savings/AccountOverview";
import { TransactionForm } from "@/components/savings/TransactionForm";
import { TransactionHistory } from "@/components/savings/TransactionHistory";
import { SavingsGoals } from "@/components/savings/SavingsGoals";
import { useSavingsAccount, useCreateSavingsAccount } from "@/hooks/useSavings";
import { Wallet, History, Target } from "lucide-react";

const Savings = () => {
  const { data: account, isLoading } = useSavingsAccount();
  const createAccount = useCreateSavingsAccount();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading savings account...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Savings Account</h1>
        <p className="text-muted-foreground">
          Manage your savings, track goals, and view transaction history
        </p>
      </div>

      <AccountOverview
        account={account}
        onCreateAccount={() => createAccount.mutate()}
        isCreating={createAccount.isPending}
      />

      {account && (
        <Tabs defaultValue="transactions" className="space-y-4">
          <TabsList>
            <TabsTrigger value="transactions" className="gap-2">
              <Wallet className="h-4 w-4" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
            <TabsTrigger value="goals" className="gap-2">
              <Target className="h-4 w-4" />
              Goals
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-4">
            <div className="grid gap-6 lg:grid-cols-2">
              <TransactionForm
                accountId={account.id}
                currentBalance={Number(account.balance)}
              />
              <SavingsGoals accountId={account.id} />
            </div>
          </TabsContent>

          <TabsContent value="history">
            <TransactionHistory accountId={account.id} />
          </TabsContent>

          <TabsContent value="goals">
            <SavingsGoals accountId={account.id} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default Savings;
