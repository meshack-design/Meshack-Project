import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, TrendingUp, PiggyBank } from "lucide-react";
import { SavingsAccount } from "@/hooks/useSavings";

interface AccountOverviewProps {
  account: SavingsAccount | null;
  onCreateAccount: () => void;
  isCreating: boolean;
}

export const AccountOverview = ({
  account,
  onCreateAccount,
  isCreating,
}: AccountOverviewProps) => {
  if (!account) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <PiggyBank className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Savings Account</h3>
          <p className="text-muted-foreground text-center mb-4">
            Start saving today by opening a new savings account
          </p>
          <Button onClick={onCreateAccount} disabled={isCreating}>
            {isCreating ? "Creating..." : "Open Savings Account"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            KES {Number(account.balance).toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">
            Account: {account.account_number}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Interest Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{account.interest_rate}%</div>
          <p className="text-xs text-muted-foreground">Per annum</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Account Status</CardTitle>
          <PiggyBank className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">Active</div>
          <p className="text-xs text-muted-foreground">
            Since {new Date(account.created_at).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
