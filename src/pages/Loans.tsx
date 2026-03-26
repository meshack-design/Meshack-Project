import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { LoanProductCard } from '@/components/loans/LoanProductCard';
import { LoanApplicationForm } from '@/components/loans/LoanApplicationForm';
import { ActiveLoans } from '@/components/loans/ActiveLoans';
import { LoanHistory } from '@/components/loans/LoanHistory';
import { DisbursementHistory } from '@/components/loans/DisbursementHistory';
import { useLoanProducts, useUserLoans, LoanProduct } from '@/hooks/useLoans';
import { CreditCard, Package, History, TrendingUp, Banknote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function Loans() {
  const [selectedProduct, setSelectedProduct] = useState<LoanProduct | null>(null);
  const [applicationOpen, setApplicationOpen] = useState(false);
  const { data: products, isLoading: productsLoading } = useLoanProducts();
  const { data: loans, isLoading: loansLoading } = useUserLoans();

  const handleApply = (product: LoanProduct) => {
    setSelectedProduct(product);
    setApplicationOpen(true);
  };

  const activeLoans = loans?.filter(l => ['active', 'approved'].includes(l.status)) || [];
  const totalBalance = activeLoans.reduce((sum, l) => sum + l.balance, 0);
  const totalBorrowed = loans?.reduce((sum, l) => sum + l.amount, 0) || 0;
  const pendingApplications = loans?.filter(l => l.status === 'pending').length || 0;

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Loans</h1>
          <p className="text-muted-foreground">Manage your loans and apply for new ones</p>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Loans</p>
                <p className="text-xl font-bold">{activeLoans.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="p-2 bg-destructive/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Outstanding Balance</p>
                <p className="text-xl font-bold">{formatCurrency(totalBalance)}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Package className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Borrowed</p>
                <p className="text-xl font-bold">{formatCurrency(totalBorrowed)}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <History className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Applications</p>
                <p className="text-xl font-bold">{pendingApplications}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="products" className="space-y-4">
          <TabsList>
            <TabsTrigger value="products">Loan Products</TabsTrigger>
            <TabsTrigger value="active">Active Loans</TabsTrigger>
            <TabsTrigger value="history">Loan History</TabsTrigger>
            <TabsTrigger value="disbursements">Disbursements</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4">
            {productsLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-64" />
                ))}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {products?.map((product) => (
                  <LoanProductCard
                    key={product.id}
                    product={product}
                    onApply={handleApply}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="active">
            {loansLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-48" />
                <Skeleton className="h-48" />
              </div>
            ) : (
              <ActiveLoans loans={loans || []} />
            )}
          </TabsContent>

          <TabsContent value="history">
            {loansLoading ? (
              <Skeleton className="h-64" />
            ) : (
              <LoanHistory loans={loans || []} />
            )}
          </TabsContent>

          <TabsContent value="disbursements">
            <DisbursementHistory />
          </TabsContent>
        </Tabs>
      </div>

      <LoanApplicationForm
        product={selectedProduct}
        open={applicationOpen}
        onOpenChange={setApplicationOpen}
      />
    </>
  );
}
