import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Package, Camera, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AddProduct() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('id');

  const [formData, setFormData] = useState({
    name: "",
    category: "product",
    price: "",
    cost_price: "",
    quantity: "",
    low_stock_threshold: "5",
    photo_url: ""
  });
  const [uploading, setUploading] = useState(false);

  // Fetch product if editing
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
    enabled: !!editId,
    initialData: [],
  });

  useEffect(() => {
    if (editId && products.length > 0) {
      const product = products.find(p => p.id === editId);
      if (product) {
        setFormData({
          name: product.name || "",
          category: product.category || "product",
          price: product.price?.toString() || "",
          cost_price: product.cost_price?.toString() || "",
          quantity: product.quantity?.toString() || "",
          low_stock_threshold: product.low_stock_threshold?.toString() || "5",
          photo_url: product.photo_url || ""
        });
      }
    }
  }, [editId, products]);

  const createProductMutation = useMutation({
    mutationFn: (data) => editId 
      ? base44.entities.Product.update(editId, data)
      : base44.entities.Product.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate(createPageUrl("Products"));
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const data = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      cost_price: parseFloat(formData.cost_price) || 0,
      quantity: parseInt(formData.quantity) || 0,
      low_stock_threshold: parseInt(formData.low_stock_threshold) || 5,
    };

    createProductMutation.mutate(data);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, photo_url: file_url });
    setUploading(false);
  };

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 pt-6">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(createPageUrl("Products"))}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {editId ? "Edit Product" : "Add Product"}
            </h1>
            <p className="text-gray-600">Quick and simple!</p>
          </div>
        </div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-white shadow-xl border-2 border-gray-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Package className="w-6 h-6 text-orange-500" />
                Product Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Photo Upload */}
                <div className="text-center">
                  <Label className="block text-sm font-medium text-gray-700 mb-3">
                    Product Photo (Optional)
                  </Label>
                  <div className="relative">
                    {formData.photo_url ? (
                      <div className="relative w-32 h-32 mx-auto">
                        <img
                          src={formData.photo_url}
                          alt="Product"
                          className="w-32 h-32 rounded-2xl object-cover"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="absolute -bottom-2 -right-2 rounded-full"
                          onClick={() => document.getElementById('photo-upload').click()}
                        >
                          <Camera className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <label
                        htmlFor="photo-upload"
                        className="w-32 h-32 mx-auto flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:border-orange-500 transition-colors bg-gray-50"
                      >
                        {uploading ? (
                          <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                        ) : (
                          <>
                            <Camera className="w-8 h-8 text-gray-400 mb-2" />
                            <span className="text-sm text-gray-500">Add Photo</span>
                          </>
                        )}
                      </label>
                    )}
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Product Name */}
                <div>
                  <Label htmlFor="name" className="text-base font-semibold">
                    What are you selling? *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Chocolate Cake, T-Shirt..."
                    className="mt-2 h-14 text-lg border-2 rounded-xl"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <Label htmlFor="category" className="text-base font-semibold">
                    What type is it? *
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger className="mt-2 h-14 text-lg border-2 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="product">📦 Product</SelectItem>
                      <SelectItem value="food">🍔 Food</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price" className="text-base font-semibold">
                      Selling Price *
                    </Label>
                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-lg font-semibold text-gray-500">$</span>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="10.00"
                        className="pl-8 h-14 text-lg border-2 rounded-xl"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="cost_price" className="text-base font-semibold">
                      Cost Price
                    </Label>
                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-lg font-semibold text-gray-500">$</span>
                      <Input
                        id="cost_price"
                        type="number"
                        step="0.01"
                        value={formData.cost_price}
                        onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                        placeholder="5.00"
                        className="pl-8 h-14 text-lg border-2 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* Quantity */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quantity" className="text-base font-semibold">
                      Stock Quantity
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="20"
                      className="mt-2 h-14 text-lg border-2 rounded-xl"
                    />
                  </div>

                  <div>
                    <Label htmlFor="low_stock_threshold" className="text-base font-semibold">
                      Alert When Below
                    </Label>
                    <Input
                      id="low_stock_threshold"
                      type="number"
                      value={formData.low_stock_threshold}
                      onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                      placeholder="5"
                      className="mt-2 h-14 text-lg border-2 rounded-xl"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white h-16 text-lg rounded-2xl shadow-lg"
                  disabled={createProductMutation.isPending}
                >
                  {createProductMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editId ? "Update Product" : "Add Product"}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Help Text */}
        <Card className="bg-blue-50 border-2 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-800">
              💡 <strong>Tip:</strong> Cost price helps calculate your profit automatically! 
              If you don't know it yet, you can add it later.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}