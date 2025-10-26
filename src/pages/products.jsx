import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  Plus, 
  Search, 
  Edit,
  Trash2,
  AlertTriangle,
  TrendingUp,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list('-updated_date'),
    initialData: [],
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id) => base44.entities.Product.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockProducts = products.filter(
    p => p.quantity <= (p.low_stock_threshold || 5)
  );

  const totalValue = products.reduce((sum, product) => 
    sum + (product.price * product.quantity), 0
  );

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Header */}
        <div className="text-center pt-6 pb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Package className="w-6 h-6 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-900">Your Products</h1>
          </div>
          <p className="text-gray-600">Manage your inventory</p>
        </div>

        {/* Stats */}
        {products.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white border-2 border-blue-100 shadow-lg">
              <CardContent className="pt-6">
                <Package className="w-8 h-8 text-blue-500 mb-2" />
                <p className="text-sm text-gray-600 mb-1">Total Products</p>
                <p className="text-3xl font-bold text-gray-900">{products.length}</p>
              </CardContent>
            </Card>

            <Card className="bg-white border-2 border-green-100 shadow-lg">
              <CardContent className="pt-6">
                <DollarSign className="w-8 h-8 text-green-500 mb-2" />
                <p className="text-sm text-gray-600 mb-1">Inventory Value</p>
                <p className="text-3xl font-bold text-gray-900">${totalValue.toFixed(0)}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <Card className="bg-amber-50 border-2 border-amber-200 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="w-5 h-5" />
                Low Stock Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-amber-700 mb-3">
                {lowStockProducts.length} product{lowStockProducts.length > 1 ? 's' : ''} running low
              </p>
            </CardContent>
          </Card>
        )}

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-14 text-lg border-2 border-gray-200 rounded-2xl"
          />
        </div>

        {/* Add Product Button */}
        <Link to={createPageUrl("AddProduct")}>
          <Button
            size="lg"
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white h-16 text-lg rounded-2xl shadow-lg"
          >
            <Plus className="mr-2 w-6 h-6" />
            Add Product
          </Button>
        </Link>

        {/* Products List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <Card className="bg-white shadow-lg">
            <CardContent className="text-center py-12">
              <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 text-lg mb-2">
                {searchTerm ? "No products found" : "No products yet"}
              </p>
              <p className="text-gray-400">
                {searchTerm ? "Try a different search" : "Add your first product to get started!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="bg-white border-2 border-gray-100 shadow-lg hover:shadow-xl transition-all">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Product Image */}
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

                        {/* Product Info */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-bold text-lg text-gray-900">
                              {product.name}
                            </h3>
                            <div className="flex gap-2">
                              <Link to={`${createPageUrl("AddProduct")}?id=${product.id}`}>
                                <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </Link>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => deleteProductMutation.mutate(product.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant="secondary" className="text-xs">
                              {product.category === 'food' ? '🍔 Food' : '📦 Product'}
                            </Badge>
                            {product.quantity <= (product.low_stock_threshold || 5) && (
                              <Badge className="bg-amber-100 text-amber-800 text-xs">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Low Stock
                              </Badge>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Price</p>
                              <p className="font-bold text-lg">${product.price}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Stock</p>
                              <p className="font-bold text-lg">{product.quantity}</p>
                            </div>
                          </div>

                          {product.cost_price > 0 && (
                            <div className="mt-2 p-2 bg-green-50 rounded-lg">
                              <div className="flex justify-between text-sm">
                                <span className="text-green-700">Profit per unit:</span>
                                <span className="font-bold text-green-600">
                                  ${(product.price - product.cost_price).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}