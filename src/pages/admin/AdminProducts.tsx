import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useAllLoanProducts, useUpdateLoanProduct, useCreateLoanProduct, LoanProduct } from "@/hooks/useAdmin";
import { Percent, Plus, Edit, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

const AdminProducts = () => {
  const { data: products, isLoading } = useAllLoanProducts();
  const updateProduct = useUpdateLoanProduct();
  const createProduct = useCreateLoanProduct();
  
  const [editingProduct, setEditingProduct] = useState<LoanProduct | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    min_amount: 0,
    max_amount: 0,
    interest_rate: 0,
    max_term_months: 0,
    processing_fee_percent: 0,
    is_active: true,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const openEditDialog = (product: LoanProduct) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description ?? "",
      min_amount: product.min_amount,
      max_amount: product.max_amount,
      interest_rate: product.interest_rate,
      max_term_months: product.max_term_months,
      processing_fee_percent: product.processing_fee_percent ?? 0,
      is_active: product.is_active ?? true,
    });
  };

  const openCreateDialog = () => {
    setIsCreating(true);
    setFormData({
      name: "",
      description: "",
      min_amount: 5000,
      max_amount: 500000,
      interest_rate: 12,
      max_term_months: 24,
      processing_fee_percent: 1,
      is_active: true,
    });
  };

  const handleSave = async () => {
    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({
          id: editingProduct.id,
          ...formData,
        });
        toast.success("Loan product updated successfully");
      } else {
        await createProduct.mutateAsync(formData);
        toast.success("Loan product created successfully");
      }
      setEditingProduct(null);
      setIsCreating(false);
    } catch (error) {
      toast.error("Failed to save loan product");
    }
  };

  const handleToggleActive = async (product: LoanProduct) => {
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        is_active: !product.is_active,
      });
      toast.success(`Product ${product.is_active ? "deactivated" : "activated"}`);
    } catch (error) {
      toast.error("Failed to update product status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Loan Products</h1>
          <p className="text-muted-foreground mt-1">
            Configure loan types and interest rates
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product) => (
            <Card key={product.id} className={!product.is_active ? "opacity-60" : ""}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {product.name}
                    {!product.is_active && (
                      <Badge variant="secondary">Inactive</Badge>
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {product.description}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => openEditDialog(product)}>
                  <Edit className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-xs text-muted-foreground">Interest Rate</p>
                    <p className="text-xl font-bold text-primary">{product.interest_rate}%</p>
                    <p className="text-xs text-muted-foreground">per annum</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-xs text-muted-foreground">Max Term</p>
                    <p className="text-xl font-bold">{product.max_term_months}</p>
                    <p className="text-xs text-muted-foreground">months</p>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Minimum Amount</span>
                    <span className="font-medium">{formatCurrency(product.min_amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Maximum Amount</span>
                    <span className="font-medium">{formatCurrency(product.max_amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="font-medium">{product.processing_fee_percent ?? 0}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <span className="text-sm text-muted-foreground">Active</span>
                  <Switch
                    checked={product.is_active ?? true}
                    onCheckedChange={() => handleToggleActive(product)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Percent className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No loan products configured</p>
            <Button onClick={openCreateDialog} className="mt-4">
              <Plus className="w-4 h-4 mr-2" />
              Create First Product
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={!!editingProduct || isCreating} onOpenChange={() => { setEditingProduct(null); setIsCreating(false); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Loan Product" : "Create Loan Product"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="min_amount">Min Amount (KES)</Label>
                <Input
                  id="min_amount"
                  type="number"
                  value={formData.min_amount}
                  onChange={(e) => setFormData({ ...formData, min_amount: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_amount">Max Amount (KES)</Label>
                <Input
                  id="max_amount"
                  type="number"
                  value={formData.max_amount}
                  onChange={(e) => setFormData({ ...formData, max_amount: Number(e.target.value) })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="interest_rate">Interest Rate (%)</Label>
                <Input
                  id="interest_rate"
                  type="number"
                  step="0.1"
                  value={formData.interest_rate}
                  onChange={(e) => setFormData({ ...formData, interest_rate: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_term">Max Term (months)</Label>
                <Input
                  id="max_term"
                  type="number"
                  value={formData.max_term_months}
                  onChange={(e) => setFormData({ ...formData, max_term_months: Number(e.target.value) })}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="processing_fee">Processing Fee (%)</Label>
              <Input
                id="processing_fee"
                type="number"
                step="0.1"
                value={formData.processing_fee_percent}
                onChange={(e) => setFormData({ ...formData, processing_fee_percent: Number(e.target.value) })}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="is_active">Active</Label>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingProduct(null); setIsCreating(false); }}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={updateProduct.isPending || createProduct.isPending}>
              {(updateProduct.isPending || createProduct.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProducts;
