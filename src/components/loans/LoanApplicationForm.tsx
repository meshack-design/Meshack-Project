import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { LoanProduct, calculateLoan, useApplyLoan } from '@/hooks/useLoans';
import { Loader2 } from 'lucide-react';

interface LoanApplicationFormProps {
  product: LoanProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function LoanApplicationForm({ product, open, onOpenChange }: LoanApplicationFormProps) {
  const [amount, setAmount] = useState(0);
  const [termMonths, setTermMonths] = useState(12);
  const [purpose, setPurpose] = useState('');
  const applyLoan = useApplyLoan();

  useEffect(() => {
    if (product) {
      setAmount(product.min_amount);
      setTermMonths(Math.min(12, product.max_term_months));
    }
  }, [product]);

  if (!product) return null;

  const loanCalc = calculateLoan(amount, product.interest_rate, termMonths);
  const processingFee = amount * (product.processing_fee_percent / 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await applyLoan.mutateAsync({
      loan_product_id: product.id,
      amount,
      term_months: termMonths,
      purpose,
      interest_rate: product.interest_rate,
      monthly_payment: loanCalc.monthlyPayment,
      total_amount: loanCalc.totalAmount,
    });

    onOpenChange(false);
    setAmount(product.min_amount);
    setTermMonths(12);
    setPurpose('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply for {product.name}</DialogTitle>
          <DialogDescription>
            Fill in the details below to submit your loan application.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label>Loan Amount: {formatCurrency(amount)}</Label>
            <Slider
              value={[amount]}
              onValueChange={([val]) => setAmount(val)}
              min={product.min_amount}
              max={product.max_amount}
              step={1000}
              className="mt-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{formatCurrency(product.min_amount)}</span>
              <span>{formatCurrency(product.max_amount)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Repayment Period: {termMonths} months</Label>
            <Slider
              value={[termMonths]}
              onValueChange={([val]) => setTermMonths(val)}
              min={1}
              max={product.max_term_months}
              step={1}
              className="mt-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1 month</span>
              <span>{product.max_term_months} months</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose (Optional)</Label>
            <Textarea
              id="purpose"
              placeholder="Describe the purpose of this loan..."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              maxLength={500}
            />
          </div>

          <Card className="bg-muted/50">
            <CardContent className="pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Monthly Payment</span>
                <span className="font-semibold">{formatCurrency(loanCalc.monthlyPayment)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Interest</span>
                <span>{formatCurrency(loanCalc.totalInterest)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Processing Fee</span>
                <span>{formatCurrency(processingFee)}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t">
                <span className="font-medium">Total Repayment</span>
                <span className="font-bold text-primary">{formatCurrency(loanCalc.totalAmount)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={applyLoan.isPending}>
              {applyLoan.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Application
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
