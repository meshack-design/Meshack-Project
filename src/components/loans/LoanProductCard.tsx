import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoanProduct } from '@/hooks/useLoans';
import { Percent, Calendar, Banknote } from 'lucide-react';

interface LoanProductCardProps {
  product: LoanProduct;
  onApply: (product: LoanProduct) => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function LoanProductCard({ product, onApply }: LoanProductCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{product.name}</CardTitle>
            <CardDescription className="mt-1">{product.description}</CardDescription>
          </div>
          <Badge variant="secondary">{product.interest_rate}% p.a.</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Banknote className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Amount Range</p>
              <p className="font-medium">{formatCurrency(product.min_amount)} - {formatCurrency(product.max_amount)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Max Term</p>
              <p className="font-medium">{product.max_term_months} months</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Processing Fee</p>
              <p className="font-medium">{product.processing_fee_percent}%</p>
            </div>
          </div>
        </div>
        <Button onClick={() => onApply(product)} className="w-full">
          Apply Now
        </Button>
      </CardContent>
    </Card>
  );
}
