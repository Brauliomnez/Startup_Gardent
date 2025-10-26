import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Package, 
  Plus, 
  Minus, 
  Check, 
  Sparkles,
  AlertCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function RecordSale() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list('-updated_date'),
    initialData: [],
  });

  const recordSaleMutation = useMutation({
    mutationFn: async ({ product, quantity }) => {
      const saleData = {
        product_id: product.id,
        product_name: product.name,
        quantity: quantity,
        sale_price: product.price,
        cost_price: product.cost_price || 0,
        total_amount: product.price * quantity,
        profit: (product.price - (product.cost_price || 0)) * quantity,
        sale_date: new Date().toISOString()
      };
      
      await base44.entities.Sale.create(saleData);
      
      // Update product quantity
      await base44.entities.Product.update(product.id, {
        quantity: Math.max(0, product.quantity - quantity)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setSelectedProduct(null);
        setQuantity(1);
      }, 2000);
    },
  });

  const handleRecordSale = () => {
    if (!selectedProduct) return;
    recordSaleMutation.mutate({ product: selectedProduct, quantity });
  };

  const totalAmount = selectedProduct ? selectedProduct.price * quantity : 0;
  const profit = selectedProduct 
    ? (selectedProduct.price - (selectedProduct.cost_price || 0)) * quantity 
    : 0;

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Header */}
        <div className="text-center pt-6 pb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <ShoppingBag className="w-6 h-6 text-green-500" />
            <h1 className="text-3xl font-bold text-gray-900">Record Sale</h1>
          </div>
          <p className="text-gray-600">Quick and easy - just tap!</p>
        </div>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
            >
              <Alert className="bg-green-50 border-2 border-green-500">
                <Check className="h-5 w-5 text-green-600" />
                <AlertDescription className="text-green-800 font-semibold text-lg">
                  Sale recorded! 🎉
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No Products Warning */}
        {products.length === 0 && (
          <Alert className="bg-amber-50 border-2 border-amber-500">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <AlertDescription className="text-amber-800">
              You need to add products first before recording sales.
            </AlertDescription>
          </Alert>
        )}

        {/* Product Selection */}
        {!selectedProduct ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Card className="bg-white shadow-xl border-2 border-gray-100">
              <CardHeader>
                <CardTitle className="text-xl">Select Product</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
                    </div>
                  ) : products.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                      <p className="text-gray-600 mb-4">No products yet</p>
                      <Button
                        onClick={() => navigate(createPageUrl("AddProduct"))}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        <Plus className="mr-2 w-4 h-4" />
                        Add Your First Product
                      </Button>
                    </div>
                  ) : (
                    products.map((product) => (
                      <motion.div
                        key={product.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Card
                          onClick={() => setSelectedProduct(product)}
                          className="cursor-pointer border-2 border-gray-200 hover:border-orange-500 transition-all bg-gradient-to-br from-white to-gray-50"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              {product.photo_url ? (
                                <img
                                  src={product.photo_url}
                                  alt={product.name}
                                  className="w-16 h-16 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center">
                                  <Package className="w-8 h-8 text-orange-400" />
                                </div>
                              )}
                              <div className="flex-1">
                                <h3 className="font-bold text-lg text-gray-900">{product.name}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="secondary" className="text-xs">
                                    {product.category === 'food' ? '🍔 Food' : '📦 Product'}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Stock: {product.quantity}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-bold text-gray-900">${product.price}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Selected Product Card */}
            <Card className="bg-gradient-to-br from-orange-500 to-amber-500 text-white border-none shadow-xl">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4 mb-4">
                  {selectedProduct.photo_url ? (
                    <img
                      src={selectedProduct.photo_url}
                      alt={selectedProduct.name}
                      className="w-20 h-20 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-white/20 flex items-center justify-center">
                      <Package className="w-10 h-10 text-white" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold">{selectedProduct.name}</h2>
                    <p className="text-orange-100">Stock: {selectedProduct.quantity} available</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quantity Selector */}
            <Card className="bg-white shadow-xl border-2 border-gray-100">
              <CardHeader>
                <CardTitle className="text-xl">How many?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-6 py-4">
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-16 h-16 rounded-full border-2"
                  >
                    <Minus className="w-6 h-6" />
                  </Button>
                  
                  <div className="text-center">
                    <Input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 h-16 text-center text-3xl font-bold border-2 rounded-2xl"
                      min="1"
                      max={selectedProduct.quantity}
                    />
                  </div>

                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => setQuantity(Math.min(selectedProduct.quantity, quantity + 1))}
                    className="w-16 h-16 rounded-full border-2"
                    disabled={quantity >= selectedProduct.quantity}
                  >
                    <Plus className="w-6 h-6" />
                  </Button>
                </div>

                {quantity >= selectedProduct.quantity && (
                  <p className="text-center text-amber-600 text-sm mt-2">
                    ⚠️ Maximum stock reached
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Sale Summary */}
            <Card className="bg-white shadow-xl border-2 border-gray-100">
              <CardHeader>
                <CardTitle className="text-xl">Sale Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-lg">
                  <span className="text-gray-600">Price per unit:</span>
                  <span className="font-bold">${selectedProduct.price}</span>
                </div>
                <div className="flex justify-between items-center text-lg">
                  <span className="text-gray-600">Quantity:</span>
                  <span className="font-bold">{quantity}</span>
                </div>
                <div className="h-px bg-gray-200"></div>
                <div className="flex justify-between items-center text-2xl">
                  <span className="font-bold text-gray-900">Total:</span>
                  <span className="font-bold text-green-600">${totalAmount.toFixed(2)}</span>
                </div>
                {selectedProduct.cost_price && (
                  <div className="flex justify-between items-center text-lg bg-green-50 p-3 rounded-xl">
                    <span className="text-green-800">Your Profit:</span>
                    <span className="font-bold text-green-600">+${profit.toFixed(2)}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  setSelectedProduct(null);
                  setQuantity(1);
                }}
                className="h-16 text-lg rounded-2xl border-2"
              >
                Cancel
              </Button>
              <Button
                size="lg"
                onClick={handleRecordSale}
                disabled={recordSaleMutation.isPending || quantity > selectedProduct.quantity}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white h-16 text-lg rounded-2xl shadow-lg"
              >
                {recordSaleMutation.isPending ? (
                  "Recording..."
                ) : (
                  <>
                    <Check className="mr-2 w-5 h-5" />
                    Record Sale
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}