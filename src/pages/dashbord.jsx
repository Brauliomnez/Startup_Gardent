import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle,
  Plus,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";
import { format, startOfDay, endOfDay } from "date-fns";

export default function Dashboard() {
  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
    initialData: [],
  });

  const { data: sales = [], isLoading: loadingSales } = useQuery({
    queryKey: ['sales'],
    queryFn: () => base44.entities.Sale.list('-sale_date'),
    initialData: [],
  });

  // Calculate today's metrics
  const today = new Date();
  const todayStart = startOfDay(today).toISOString();
  const todayEnd = endOfDay(today).toISOString();

  const todaysSales = sales.filter(sale => {
    const saleDate = new Date(sale.sale_date);
    return saleDate >= new Date(todayStart) && saleDate <= new Date(todayEnd);
  });

  const todaysRevenue = todaysSales.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
  const todaysProfit = todaysSales.reduce((sum, sale) => sum + (sale.profit || 0), 0);
  const totalProfit = sales.reduce((sum, sale) => sum + (sale.profit || 0), 0);

  // Low stock products
  const lowStockProducts = products.filter(
    p => p.quantity <= (p.low_stock_threshold || 5)
  );

  const isFirstTime = products.length === 0 && sales.length === 0;

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center pt-6 pb-4"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-900">Your Business</h1>
          </div>
          <p className="text-gray-600">
            {isFirstTime ? "Let's start your journey!" : "Keep growing every day!"}
          </p>
        </motion.div>

        {/* First Time Welcome */}
        {isFirstTime && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="bg-gradient-to-br from-orange-500 to-amber-500 text-white border-none shadow-xl">
              <CardContent className="pt-6">
                <h2 className="text-2xl font-bold mb-3">Welcome! 🎉</h2>
                <p className="mb-6 text-orange-50">
                  Let's add your first product! It only takes a few seconds.
                </p>
                <Link to={createPageUrl("AddProduct")}>
                  <Button size="lg" className="w-full bg-white text-orange-600 hover:bg-orange-50">
                    <Plus className="mr-2 w-5 h-5" />
                    Add Your First Product
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stats Grid */}
        {!isFirstTime && (
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white border-2 border-green-100 shadow-lg">
                <CardContent className="pt-6">
                  <DollarSign className="w-8 h-8 text-green-500 mb-2" />
                  <p className="text-sm text-gray-600 mb-1">Today's Sales</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ${todaysRevenue.toFixed(0)}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    {todaysSales.length} transactions
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white border-2 border-blue-100 shadow-lg">
                <CardContent className="pt-6">
                  <TrendingUp className="w-8 h-8 text-blue-500 mb-2" />
                  <p className="text-sm text-gray-600 mb-1">Today's Profit</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ${todaysProfit.toFixed(0)}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Total: ${totalProfit.toFixed(0)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-amber-50 border-2 border-amber-200 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-amber-800">
                  <AlertTriangle className="w-5 h-5" />
                  Low Stock Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-amber-700 mb-3">
                  {lowStockProducts.length} product{lowStockProducts.length > 1 ? 's' : ''} running low:
                </p>
                <div className="space-y-2">
                  {lowStockProducts.slice(0, 3).map(product => (
                    <div key={product.id} className="flex justify-between items-center bg-white p-3 rounded-lg">
                      <span className="font-medium text-gray-900">{product.name}</span>
                      <span className="text-amber-600 font-bold">{product.quantity} left</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4"
        >
          <Link to={createPageUrl("AddProduct")}>
            <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer">
              <CardContent className="pt-6 text-center">
                <Package className="w-10 h-10 mx-auto mb-3" />
                <p className="font-semibold text-lg">Add Product</p>
                <p className="text-xs text-purple-100 mt-1">Quick & easy</p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("RecordSale")}>
            <Card className="bg-gradient-to-br from-green-500 to-emerald-500 text-white border-none shadow-xl hover:shadow-2xl transition-all cursor-pointer">
              <CardContent className="pt-6 text-center">
                <ShoppingBag className="w-10 h-10 mx-auto mb-3" />
                <p className="font-semibold text-lg">Record Sale</p>
                <p className="text-xs text-green-100 mt-1">One tap</p>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Recent Sales */}
        {sales.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Recent Sales</span>
                  <ShoppingBag className="w-5 h-5 text-gray-400" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {sales.slice(0, 5).map(sale => (
                    <div key={sale.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{sale.product_name}</p>
                        <p className="text-sm text-gray-500">
                          {format(new Date(sale.sale_date), "MMM d, h:mm a")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">${sale.total_amount.toFixed(2)}</p>
                        <p className="text-sm text-green-600">+${sale.profit.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}