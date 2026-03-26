import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Target, Plus, Trash2, CheckCircle } from "lucide-react";
import {
  useSavingsGoals,
  useCreateGoal,
  useUpdateGoal,
  useDeleteGoal,
  SavingsGoal,
} from "@/hooks/useSavings";
import { format } from "date-fns";

interface SavingsGoalsProps {
  accountId: string;
}

export const SavingsGoals = ({ accountId }: SavingsGoalsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [contributionAmount, setContributionAmount] = useState<Record<string, string>>({});

  const { data: goals, isLoading } = useSavingsGoals(accountId);
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    createGoal.mutate(
      {
        accountId,
        name: goalName,
        targetAmount: parseFloat(targetAmount),
        targetDate: targetDate ? new Date(targetDate) : undefined,
      },
      {
        onSuccess: () => {
          setGoalName("");
          setTargetAmount("");
          setTargetDate("");
          setIsOpen(false);
        },
      }
    );
  };

  const handleContribute = (goal: SavingsGoal) => {
    const amount = parseFloat(contributionAmount[goal.id] || "0");
    if (amount <= 0) return;

    const newAmount = Number(goal.current_amount) + amount;
    const isCompleted = newAmount >= Number(goal.target_amount);

    updateGoal.mutate({
      goalId: goal.id,
      currentAmount: newAmount,
      isCompleted,
    });

    setContributionAmount((prev) => ({ ...prev, [goal.id]: "" }));
  };

  const getProgress = (goal: SavingsGoal) => {
    return Math.min(
      (Number(goal.current_amount) / Number(goal.target_amount)) * 100,
      100
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Savings Goals
        </CardTitle>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Savings Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="goal-name">Goal Name</Label>
                <Input
                  id="goal-name"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="e.g., Emergency Fund"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-amount">Target Amount (KES)</Label>
                <Input
                  id="target-amount"
                  type="number"
                  min="1"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="100000"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-date">Target Date (Optional)</Label>
                <Input
                  id="target-date"
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={createGoal.isPending}>
                {createGoal.isPending ? "Creating..." : "Create Goal"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading goals...
          </div>
        ) : !goals || goals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No savings goals yet</p>
            <p className="text-sm">Create a goal to start tracking your savings</p>
          </div>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className={`p-4 rounded-lg border ${
                  goal.is_completed ? "bg-green-50 border-green-200" : "bg-muted/50"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {goal.is_completed ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Target className="h-5 w-5 text-primary" />
                    )}
                    <h4 className="font-semibold">{goal.name}</h4>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => deleteGoal.mutate(goal.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mb-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span>
                      KES {Number(goal.current_amount).toLocaleString()} of KES{" "}
                      {Number(goal.target_amount).toLocaleString()}
                    </span>
                    <span className="font-medium">{getProgress(goal).toFixed(0)}%</span>
                  </div>
                  <Progress value={getProgress(goal)} className="h-2" />
                </div>

                {goal.target_date && (
                  <p className="text-xs text-muted-foreground mb-3">
                    Target: {format(new Date(goal.target_date), "MMM dd, yyyy")}
                  </p>
                )}

                {!goal.is_completed && (
                  <div className="flex gap-2 mt-3">
                    <Input
                      type="number"
                      min="1"
                      placeholder="Amount"
                      value={contributionAmount[goal.id] || ""}
                      onChange={(e) =>
                        setContributionAmount((prev) => ({
                          ...prev,
                          [goal.id]: e.target.value,
                        }))
                      }
                      className="flex-1"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleContribute(goal)}
                      disabled={updateGoal.isPending}
                    >
                      Add
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
